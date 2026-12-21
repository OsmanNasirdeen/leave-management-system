"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import useSWR from "swr";
import { toast } from "sonner";
import { FieldError } from "@/components/field-error";
import { ErrorState } from "@/components/error-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ApiError, apiFetch, backendPath, swrFetcher } from "@/lib/api";
import type { Collection, LeaveBalance, LeaveRequest, LeaveType, Resource } from "@/lib/types";

const schema = z.object({
  leave_type_id: z.number().int().positive("Choose a leave type."),
  start_date: z.string().min(1, "Choose a start date."),
  end_date: z.string().min(1, "Choose an end date."),
  reason: z.string().trim().min(1, "Explain why you need leave.").max(2000, "Keep the reason under 2,000 characters."),
}).refine((data) => !data.start_date || !data.end_date || data.end_date >= data.start_date, { path: ["end_date"], message: "End date cannot be before the start date." }).refine((data) => !data.start_date || !data.end_date || data.start_date.slice(0, 4) === data.end_date.slice(0, 4), { path: ["end_date"], message: "The request must stay within one calendar year." });
type Values = z.infer<typeof schema>;

export function LeaveRequestForm({ request }: { request?: LeaveRequest }) {
  const router = useRouter();
  const { data: types, error: typesError } = useSWR<Collection<LeaveType>>(backendPath("/leave-types"), swrFetcher);
  const { data: balances } = useSWR<Collection<LeaveBalance>>(backendPath("/leave-balances"), swrFetcher);
  const { register, control, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { leave_type_id: request?.leave_type.id ?? 0, start_date: request?.start_date ?? "", end_date: request?.end_date ?? "", reason: request?.reason ?? "" },
  });
  const [typeId, startDate, endDate] = useWatch({ control, name: ["leave_type_id", "start_date", "end_date"] });
  const duration = useMemo(() => {
    if (!startDate || !endDate || endDate < startDate) return 0;
    const start = new Date(`${startDate}T00:00:00Z`).getTime();
    const end = new Date(`${endDate}T00:00:00Z`).getTime();
    return Math.floor((end - start) / 86400000) + 1;
  }, [endDate, startDate]);
  const balance = balances?.data.find((item) => item.leave_type.id === Number(typeId) && (!startDate || item.year === Number(startDate.slice(0, 4))));

  const onSubmit = handleSubmit(async (values) => {
    try {
      const endpoint = request ? backendPath(`/leave-requests/${request.id}`) : backendPath("/leave-requests");
      const result = await apiFetch<Resource<LeaveRequest>>(endpoint, { method: request ? "PUT" : "POST", body: JSON.stringify(values) });
      toast.success(result.message ?? (request ? "Leave request updated." : "Leave request submitted."));
      router.push(`/requests/${result.data.id}`);
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError) {
        const formFields = ["leave_type_id", "start_date", "end_date", "reason"];
        Object.entries(error.errors).forEach(([field, messages]) => {
          if (formFields.includes(field)) setError(field as keyof Values, { message: messages[0] });
          else setError("root", { message: messages[0] });
        });
        if (!Object.keys(error.errors).length) setError("root", { message: error.message });
      }
    }
  });

  if (typesError) return <ErrorState message="Leave types could not be loaded." />;
  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      {errors.root && <div className="border border-[#e8beb9] bg-[#fff7f6] p-3 text-sm text-[#8b342e]">{errors.root.message}</div>}
      <div><Label>Leave type</Label><Controller control={control} name="leave_type_id" render={({ field }) => <Select value={field.value ? String(field.value) : ""} onValueChange={(value) => field.onChange(Number(value))}><SelectTrigger className="mt-2"><SelectValue placeholder="Choose a leave type" /></SelectTrigger><SelectContent>{types?.data.map((type) => <SelectItem key={type.id} value={String(type.id)}>{type.name}</SelectItem>)}</SelectContent></Select>} /><FieldError message={errors.leave_type_id?.message} /></div>
      <div className="grid gap-5 sm:grid-cols-2"><div><Label htmlFor="start_date">Start date</Label><Input id="start_date" type="date" className="mt-2" {...register("start_date")} /><FieldError message={errors.start_date?.message} /></div><div><Label htmlFor="end_date">End date</Label><Input id="end_date" type="date" className="mt-2" {...register("end_date")} /><FieldError message={errors.end_date?.message} /></div></div>
      <div className="grid gap-3 border border-rule bg-[#f8fafb] p-4 text-sm sm:grid-cols-2"><div><p className="text-muted">Request duration</p><p className="mt-1 font-semibold tabular-nums">{duration || 0} {duration === 1 ? "day" : "days"}</p></div><div><p className="text-muted">Available balance</p><p className="mt-1 font-semibold tabular-nums">{balance ? `${balance.remaining_days} days` : "Choose a type and year"}</p></div></div>
      <div><Label htmlFor="reason">Reason</Label><Textarea id="reason" className="mt-2" placeholder="Give a brief reason for your request" {...register("reason")} /><FieldError message={errors.reason?.message} /></div>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><Button type="button" variant="secondary" onClick={() => router.back()} disabled={isSubmitting}>Cancel</Button><Button type="submit" disabled={isSubmitting || !types}>{isSubmitting ? "Saving…" : request ? "Save changes" : "Submit request"}</Button></div>
    </form>
  );
}
