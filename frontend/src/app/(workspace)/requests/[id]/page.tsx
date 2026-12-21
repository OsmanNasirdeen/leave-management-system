"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Check, Pencil, X } from "lucide-react";
import useSWR from "swr";
import { toast } from "sonner";
import { useAuth } from "@/components/auth-provider";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { ErrorState } from "@/components/error-state";
import { LeaveRequestForm } from "@/components/leave-request-form";
import { PageHeader } from "@/components/page-header";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch, backendPath, firstError, swrFetcher } from "@/lib/api";
import type { LeaveRequest, Resource } from "@/lib/types";
import { formatDate } from "@/lib/utils";

type Action = "approve" | "reject" | "cancel";

export default function RequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [action, setAction] = useState<Action>();
  const [pending, setPending] = useState(false);
  const { data, error, mutate } = useSWR<Resource<LeaveRequest>>(backendPath(`/leave-requests/${id}`), swrFetcher);
  const request = data?.data;
  const admin = user?.role === "admin";

  async function applyAction() {
    if (!request || !action) return;
    setPending(true);
    try {
      const result = await apiFetch<Resource<LeaveRequest>>(backendPath(`/leave-requests/${id}/${action}`), { method: "PATCH" });
      toast.success(result.message ?? "Request updated.");
      setAction(undefined);
      await mutate();
      if (action === "cancel") router.refresh();
    } catch (error) { toast.error(firstError(error)); } finally { setPending(false); }
  }

  if (!data && !error) return <div className="space-y-5"><Skeleton className="h-20 w-full" /><Skeleton className="h-80 w-full" /></div>;
  if (error || !request) return <ErrorState message="This leave request could not be loaded or you do not have access to it." retry={() => void mutate()} />;
  if (editing) return <div className="mx-auto max-w-3xl space-y-7"><PageHeader title="Edit leave request" description="Only pending requests can be changed." /><section className="border border-rule bg-white p-5 sm:p-7"><LeaveRequestForm request={request} /></section></div>;

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <Link href="/requests" className="inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-foreground"><ArrowLeft className="size-4" />Back to requests</Link>
      <PageHeader title={`Leave request #${request.id}`} description={`Submitted ${formatDate(request.created_at)} by ${request.employee.name}.`} action={<div className="flex flex-wrap gap-2">{request.status === "pending" && (admin ? <><Button onClick={() => setAction("approve")}><Check className="size-4" />Approve</Button><Button variant="secondary" onClick={() => setAction("reject")}><X className="size-4" />Reject</Button></> : <><Button variant="secondary" onClick={() => setEditing(true)}><Pencil className="size-4" />Edit</Button><Button variant="danger" onClick={() => setAction("cancel")}>Cancel request</Button></>)}</div>} />
      <section className="border border-rule bg-white">
        <div className="grid gap-px bg-rule sm:grid-cols-2 lg:grid-cols-4"><Detail label="Status"><StatusBadge status={request.status} /></Detail><Detail label="Leave type" value={request.leave_type.name} /><Detail label="Duration" value={`${request.duration_days} ${request.duration_days === 1 ? "day" : "days"}`} /><Detail label="Employee" value={request.employee.name} /></div>
        <div className="grid border-t border-rule sm:grid-cols-2"><Detail label="Start date" value={formatDate(request.start_date)} wide /><Detail label="End date" value={formatDate(request.end_date)} wide /></div>
        <div className="border-t border-rule p-5 sm:p-6"><p className="text-xs font-medium text-muted">Reason</p><p className="mt-2 max-w-3xl whitespace-pre-wrap text-sm leading-7">{request.reason}</p></div>
      </section>
      <ConfirmDialog open={Boolean(action)} onOpenChange={(open) => !open && setAction(undefined)} title={`${action === "approve" ? "Approve" : action === "reject" ? "Reject" : "Cancel"} this request?`} description={`${request.employee.name} requested ${request.duration_days} day${request.duration_days === 1 ? "" : "s"} of ${request.leave_type.name}. This action only succeeds while the request remains pending.`} confirmLabel={action === "approve" ? "Approve request" : action === "reject" ? "Reject request" : "Cancel request"} destructive={action !== "approve"} pending={pending} onConfirm={() => void applyAction()} />
    </div>
  );
}

function Detail({ label, value, children, wide }: { label: string; value?: string; children?: React.ReactNode; wide?: boolean }) {
  return <div className={`bg-white p-5 ${wide ? "sm:p-6" : ""}`}><p className="text-xs font-medium text-muted">{label}</p><div className="mt-2 text-sm font-medium">{children ?? value}</div></div>;
}
