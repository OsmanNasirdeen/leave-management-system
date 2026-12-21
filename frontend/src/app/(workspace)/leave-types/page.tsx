"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import useSWR from "swr";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { FieldError } from "@/components/field-error";
import { PageHeader } from "@/components/page-header";
import { RoleGate } from "@/components/role-gate";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, apiFetch, backendPath, firstError, swrFetcher } from "@/lib/api";
import type { Collection, LeaveType, Resource } from "@/lib/types";

const schema = z.object({ name: z.string().trim().min(1, "Enter a leave type name.").max(100), annual_days: z.number().int().min(1, "Enter at least 1 day.").max(366, "Annual days cannot exceed 366.") });
type Values = z.infer<typeof schema>;

export default function LeaveTypesPage() {
  const { data, error, mutate } = useSWR<Collection<LeaveType>>(backendPath("/leave-types"), swrFetcher);
  const [editing, setEditing] = useState<LeaveType | "new">();
  const [deleting, setDeleting] = useState<LeaveType>();
  const [deletePending, setDeletePending] = useState(false);

  async function remove() {
    if (!deleting) return;
    setDeletePending(true);
    try { const result = await apiFetch<{ message: string }>(backendPath(`/leave-types/${deleting.id}`), { method: "DELETE" }); toast.success(result.message); setDeleting(undefined); await mutate(); } catch (error) { toast.error(firstError(error)); } finally { setDeletePending(false); }
  }

  return <RoleGate allow="admin"><div className="space-y-7"><PageHeader title="Leave types" description="Manage annual allocations. Changing annual days does not rewrite existing balances." action={<Button onClick={() => setEditing("new")}><Plus className="size-4" />Add leave type</Button>} /><section className="border border-rule bg-white">{!data && !error ? <div className="space-y-3 p-5"><Skeleton className="h-14" /><Skeleton className="h-14" /></div> : error ? <div className="p-4"><ErrorState message="Leave types could not be loaded." retry={() => void mutate()} /></div> : data?.data.length ? <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm"><thead className="border-b border-rule bg-[#f8f9fb] text-xs text-muted"><tr><th className="px-4 py-3">Leave type</th><th className="px-4 py-3">Annual allocation</th><th className="px-4 py-3 text-right">Actions</th></tr></thead><tbody className="divide-y divide-rule">{data.data.map((type) => <tr key={type.id}><td className="px-4 py-4 font-medium">{type.name}</td><td className="px-4 py-4 tabular-nums">{type.annual_days} days</td><td className="px-4 py-4"><div className="flex justify-end gap-2"><Button variant="ghost" size="sm" onClick={() => setEditing(type)}><Pencil className="size-4" />Edit</Button><Button variant="ghost" size="sm" className="text-[#963a33]" onClick={() => setDeleting(type)}><Trash2 className="size-4" />Delete</Button></div></td></tr>)}</tbody></table></div> : <EmptyState title="No leave types" description="Create the first leave type to initialize employee balances." action={<Button size="sm" onClick={() => setEditing("new")}>Add leave type</Button>} />}</section><LeaveTypeDialog value={editing} onOpenChange={(open) => !open && setEditing(undefined)} onSaved={async () => { setEditing(undefined); await mutate(); }} /><ConfirmDialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(undefined)} title="Delete this leave type?" description="Unused balances will be removed. The backend will prevent deletion if any leave request references this type." confirmLabel="Delete leave type" destructive pending={deletePending} onConfirm={() => void remove()} /></div></RoleGate>;
}

function LeaveTypeDialog({ value, onOpenChange, onSaved }: { value?: LeaveType | "new"; onOpenChange: (open: boolean) => void; onSaved: () => Promise<void> }) {
  const existing = value && value !== "new" ? value : undefined;
  const { register, control, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema), values: { name: existing?.name ?? "", annual_days: existing?.annual_days ?? 20 } });
  const onSubmit = handleSubmit(async (values) => {
    try { const result = await apiFetch<Resource<LeaveType>>(backendPath(existing ? `/leave-types/${existing.id}` : "/leave-types"), { method: existing ? "PUT" : "POST", body: JSON.stringify(values) }); toast.success(result.message ?? "Leave type saved."); await onSaved(); } catch (error) { if (error instanceof ApiError) { Object.entries(error.errors).forEach(([field, messages]) => setError(field as keyof Values, { message: messages[0] })); if (!Object.keys(error.errors).length) setError("root", { message: error.message }); } }
  });
  return <Dialog open={Boolean(value)} onOpenChange={onOpenChange}><DialogContent><DialogHeader><DialogTitle>{existing ? "Edit leave type" : "Add leave type"}</DialogTitle><DialogDescription>{existing ? "Update its name or annual allocation." : "Current employees receive a balance for the new type."}</DialogDescription></DialogHeader><form onSubmit={onSubmit} className="space-y-5"><div><Label htmlFor="type-name">Name</Label><Input id="type-name" className="mt-2" {...register("name")} /><FieldError message={errors.name?.message} /></div><div><Label htmlFor="annual-days">Annual days</Label><Controller name="annual_days" control={control} render={({ field }) => <Input id="annual-days" type="number" min={1} max={366} className="mt-2" value={field.value} onChange={(event) => field.onChange(event.target.valueAsNumber)} />} /><FieldError message={errors.annual_days?.message} /></div>{errors.root && <p className="text-sm text-[#963a33]">{errors.root.message}</p>}<DialogFooter><Button type="button" variant="secondary" onClick={() => onOpenChange(false)} disabled={isSubmitting}>Cancel</Button><Button type="submit" disabled={isSubmitting}>{isSubmitting ? "Saving…" : "Save leave type"}</Button></DialogFooter></form></DialogContent></Dialog>;
}
