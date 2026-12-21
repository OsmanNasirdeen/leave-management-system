"use client";

import Link from "next/link";
import { ArrowRight, CalendarPlus } from "lucide-react";
import useSWR from "swr";
import { useAuth } from "@/components/auth-provider";
import { PageHeader } from "@/components/page-header";
import { RequestsTable } from "@/components/requests-table";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { backendPath, swrFetcher } from "@/lib/api";
import type { Collection, LeaveBalance, LeaveRequest, Paginated, User } from "@/lib/types";
import { cn } from "@/lib/utils";

function SummaryStrip({ items }: { items: { label: string; value: number | string }[] }) {
  return <div className={cn("grid border border-rule bg-white sm:grid-cols-2", items.length > 2 && "lg:grid-cols-4")}>{items.map((item, index) => <div key={item.label} className={`p-5 ${index ? "border-t border-rule sm:border-l sm:border-t-0" : ""}`}><p className="text-sm text-muted">{item.label}</p><p className="mt-2 text-2xl font-semibold tabular-nums tracking-[-0.03em]">{item.value}</p></div>)}</div>;
}

function DashboardLoading() {
  return <div className="space-y-6"><Skeleton className="h-20 w-full" /><Skeleton className="h-28 w-full" /><Skeleton className="h-72 w-full" /></div>;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const admin = user?.role === "admin";
  const { data: recent, error, mutate } = useSWR<Paginated<LeaveRequest>>(backendPath("/leave-requests?per_page=5"), swrFetcher);
  const { data: pending } = useSWR<Paginated<LeaveRequest>>(backendPath("/leave-requests?status=pending&per_page=1"), swrFetcher);
  const { data: approved } = useSWR<Paginated<LeaveRequest>>(backendPath("/leave-requests?status=approved&per_page=1"), swrFetcher);
  const { data: rejected } = useSWR<Paginated<LeaveRequest>>(admin ? backendPath("/leave-requests?status=rejected&per_page=1") : null, swrFetcher);
  const { data: employees } = useSWR<Paginated<User>>(admin ? backendPath("/employees?per_page=1") : null, swrFetcher);
  const { data: balances } = useSWR<Collection<LeaveBalance>>(!admin ? backendPath("/leave-balances") : null, swrFetcher);
  const loading = !recent || !pending || !approved || (admin ? !rejected || !employees : !balances);

  return (
    <div className="space-y-7">
      <PageHeader title={`Welcome, ${user?.name.split(" ")[0] ?? ""}`} description={admin ? "Review team leave activity and keep pending decisions moving." : "Your current allowance and latest leave activity."} action={!admin ? <Button asChild><Link href="/requests/new"><CalendarPlus className="size-4" />Request leave</Link></Button> : undefined} />
      {loading && !error ? <DashboardLoading /> : error ? <ErrorState message="Dashboard data could not be loaded." retry={() => void mutate()} /> : <>
        {admin ? <SummaryStrip items={[{ label: "Employees", value: employees?.meta.total ?? 0 }, { label: "Pending", value: pending?.meta.total ?? 0 }, { label: "Approved", value: approved?.meta.total ?? 0 }, { label: "Rejected", value: rejected?.meta.total ?? 0 }]} /> : <>
          <section><div className="mb-3 flex items-end justify-between"><div><h2 className="font-semibold">Leave allowance</h2><p className="mt-1 text-sm text-muted">Remaining calendar days for {new Date().getFullYear()}.</p></div><Link href="/balances" className="hidden items-center gap-1 text-sm font-medium text-primary hover:underline sm:flex">All balances<ArrowRight className="size-4" /></Link></div><div className="grid border border-rule bg-white sm:grid-cols-2 lg:grid-cols-3">{balances?.data.map((balance, index) => <div key={balance.id} className={`p-5 ${index ? "border-t border-rule sm:border-l sm:border-t-0" : ""}`}><div className="flex items-baseline justify-between gap-3"><p className="text-sm font-medium">{balance.leave_type.name}</p><span className="text-xs text-muted">of {balance.leave_type.annual_days}</span></div><p className="mt-4 text-3xl font-semibold tabular-nums tracking-[-0.04em]">{balance.remaining_days}<span className="ml-1.5 text-sm font-normal text-muted">days</span></p></div>)}</div></section>
          <SummaryStrip items={[{ label: "Pending requests", value: pending?.meta.total ?? 0 }, { label: "Approved requests", value: approved?.meta.total ?? 0 }]} />
        </>}
        <section className="border border-rule bg-white"><div className="flex items-center justify-between border-b border-rule px-4 py-4 sm:px-5"><div><h2 className="font-semibold">Recent requests</h2><p className="mt-1 text-sm text-muted">Latest activity from the leave register.</p></div><Button asChild variant="secondary" size="sm"><Link href="/requests">View all</Link></Button></div>{recent?.data.length ? <RequestsTable requests={recent.data} showEmployee={admin} /> : <EmptyState title="No leave requests" description={admin ? "Requests will appear here when employees submit them." : "Your submitted requests will appear here."} action={!admin ? <Button asChild size="sm"><Link href="/requests/new">Request leave</Link></Button> : undefined} />}</section>
      </>}
    </div>
  );
}
