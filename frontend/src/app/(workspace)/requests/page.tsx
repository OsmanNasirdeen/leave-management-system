"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CalendarPlus, Check, X } from "lucide-react";
import useSWR from "swr";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { PageHeader } from "@/components/page-header";
import { Pagination } from "@/components/pagination";
import { RequestsTable } from "@/components/requests-table";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch, backendPath, firstError, swrFetcher } from "@/lib/api";
import type { Collection, LeaveRequest, LeaveStatus, LeaveType, Paginated, User } from "@/lib/types";

type Decision = { request: LeaveRequest; action: "approve" | "reject" | "cancel" };

export default function RequestsPage() {
  const { user } = useAuth();
  const admin = user?.role === "admin";
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("all");
  const [typeId, setTypeId] = useState("all");
  const [employeeId, setEmployeeId] = useState("all");
  const [decision, setDecision] = useState<Decision>();
  const [pending, setPending] = useState(false);
  const query = useMemo(() => { const params = new URLSearchParams({ page: String(page), per_page: "15" }); if (status !== "all") params.set("status", status); if (typeId !== "all") params.set("leave_type_id", typeId); if (admin && employeeId !== "all") params.set("employee_id", employeeId); return params.toString(); }, [admin, employeeId, page, status, typeId]);
  const { data, error, mutate } = useSWR<Paginated<LeaveRequest>>(backendPath(`/leave-requests?${query}`), swrFetcher);
  const { data: types } = useSWR<Collection<LeaveType>>(backendPath("/leave-types"), swrFetcher);
  const { data: employees } = useSWR<Paginated<User>>(admin ? backendPath("/employees?per_page=100") : null, swrFetcher);

  const changeFilter = (setter: (value: string) => void) => (value: string) => { setter(value); setPage(1); };
  async function decide() {
    if (!decision) return;
    setPending(true);
    try {
      const result = await apiFetch<{ message?: string }>(backendPath(`/leave-requests/${decision.request.id}/${decision.action}`), { method: "PATCH" });
      toast.success(result.message ?? `Request ${decision.action}d.`);
      setDecision(undefined);
      await mutate();
    } catch (error) { toast.error(firstError(error)); } finally { setPending(false); }
  }

  return (
    <div className="space-y-7">
      <PageHeader title={admin ? "Team leave requests" : "My leave requests"} description={admin ? "Filter requests and decide pending applications." : "Track, review, and manage your submitted leave."} action={!admin ? <Button asChild><Link href="/requests/new"><CalendarPlus className="size-4" />Request leave</Link></Button> : undefined} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"><Select value={status} onValueChange={changeFilter(setStatus)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All statuses</SelectItem>{(["pending", "approved", "rejected", "cancelled"] as LeaveStatus[]).map((value) => <SelectItem key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</SelectItem>)}</SelectContent></Select><Select value={typeId} onValueChange={changeFilter(setTypeId)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All leave types</SelectItem>{types?.data.map((type) => <SelectItem key={type.id} value={String(type.id)}>{type.name}</SelectItem>)}</SelectContent></Select>{admin && <Select value={employeeId} onValueChange={changeFilter(setEmployeeId)}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All employees</SelectItem>{employees?.data.map((employee) => <SelectItem key={employee.id} value={String(employee.id)}>{employee.name}</SelectItem>)}</SelectContent></Select>}</div>
      <section className="border border-rule bg-white">{!data && !error ? <div className="space-y-3 p-5"><Skeleton className="h-10 w-full" /><Skeleton className="h-14 w-full" /><Skeleton className="h-14 w-full" /></div> : error ? <div className="p-4"><ErrorState message="Leave requests could not be loaded." retry={() => void mutate()} /></div> : data?.data.length ? <><RequestsTable requests={data.data} showEmployee={admin} actions={(request) => request.status === "pending" ? admin ? <><Button size="sm" onClick={() => setDecision({ request, action: "approve" })}><Check className="size-4" />Approve</Button><Button variant="secondary" size="sm" onClick={() => setDecision({ request, action: "reject" })}><X className="size-4" />Reject</Button></> : <Button variant="secondary" size="sm" onClick={() => setDecision({ request, action: "cancel" })}>Cancel</Button> : undefined} /><Pagination page={data.meta.current_page} lastPage={data.meta.last_page} total={data.meta.total} onPageChange={setPage} /></> : <EmptyState title="No matching requests" description="Change the filters or submit a new leave request." />}</section>
      <ConfirmDialog open={Boolean(decision)} onOpenChange={(open) => !open && setDecision(undefined)} title={`${decision?.action === "cancel" ? "Cancel" : decision?.action === "approve" ? "Approve" : "Reject"} this request?`} description={decision ? `${decision.request.employee.name} requested ${decision.request.duration_days} day${decision.request.duration_days === 1 ? "" : "s"} of ${decision.request.leave_type.name}.` : ""} confirmLabel={decision?.action === "approve" ? "Approve request" : decision?.action === "reject" ? "Reject request" : "Cancel request"} destructive={decision?.action !== "approve"} pending={pending} onConfirm={() => void decide()} />
    </div>
  );
}
