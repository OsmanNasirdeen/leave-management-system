"use client";

import useSWR from "swr";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { PageHeader } from "@/components/page-header";
import { RoleGate } from "@/components/role-gate";
import { Skeleton } from "@/components/ui/skeleton";
import { backendPath, swrFetcher } from "@/lib/api";
import type { Collection, LeaveBalance } from "@/lib/types";

export default function BalancesPage() {
  const { data, error, mutate } = useSWR<Collection<LeaveBalance>>(backendPath("/leave-balances"), swrFetcher);
  return <RoleGate allow="employee"><div className="space-y-7"><PageHeader title="Leave balances" description="Current remaining calendar days by leave type and year." />{!data && !error ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"><Skeleton className="h-44" /><Skeleton className="h-44" /><Skeleton className="h-44" /></div> : error ? <ErrorState message="Leave balances could not be loaded." retry={() => void mutate()} /> : data?.data.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.data.map((balance) => <section key={balance.id} className="border border-rule bg-white"><div className="border-b border-rule px-5 py-4"><h2 className="font-semibold">{balance.leave_type.name}</h2><p className="mt-1 text-xs text-muted">Allowance year {balance.year}</p></div><div className="p-5"><p className="text-4xl font-semibold tabular-nums tracking-[-0.05em]">{balance.remaining_days}</p><p className="mt-1 text-sm text-muted">days remaining of {balance.leave_type.annual_days}</p><div className="mt-5 h-2 overflow-hidden rounded-full bg-[#e7ebee]"><div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, (balance.remaining_days / balance.leave_type.annual_days) * 100)}%` }} /></div></div></section>)}</div> : <EmptyState title="No balances available" description="An administrator must create leave types before balances can be allocated." />}</div></RoleGate>;
}
