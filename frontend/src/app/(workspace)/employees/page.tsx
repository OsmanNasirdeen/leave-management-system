"use client";

import { useState } from "react";
import useSWR from "swr";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { PageHeader } from "@/components/page-header";
import { Pagination } from "@/components/pagination";
import { RoleGate } from "@/components/role-gate";
import { Skeleton } from "@/components/ui/skeleton";
import { backendPath, swrFetcher } from "@/lib/api";
import type { Paginated, User } from "@/lib/types";
import { formatDate, initials } from "@/lib/utils";

export default function EmployeesPage() {
  const [page, setPage] = useState(1);
  const { data, error, mutate } = useSWR<Paginated<User>>(backendPath(`/employees?page=${page}&per_page=15`), swrFetcher);
  return <RoleGate allow="admin"><div className="space-y-7"><PageHeader title="Employees" description="Registered employee accounts. Passwords and sensitive account details are never displayed." /><section className="border border-rule bg-white">{!data && !error ? <div className="space-y-3 p-5"><Skeleton className="h-14" /><Skeleton className="h-14" /><Skeleton className="h-14" /></div> : error ? <div className="p-4"><ErrorState message="Employees could not be loaded." retry={() => void mutate()} /></div> : data?.data.length ? <><div className="overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="border-b border-rule bg-[#f8f9fb] text-xs text-muted"><tr><th className="px-4 py-3">Employee</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Registered</th></tr></thead><tbody className="divide-y divide-rule">{data.data.map((employee) => <tr key={employee.id}><td className="px-4 py-3.5"><div className="flex items-center gap-3"><span className="grid size-8 place-items-center rounded-full bg-[#e4edf5] text-xs font-semibold text-primary">{initials(employee.name)}</span><span className="font-medium">{employee.name}</span></div></td><td className="px-4 py-3.5 text-muted">{employee.email}</td><td className="px-4 py-3.5 capitalize">{employee.role}</td><td className="px-4 py-3.5 text-muted">{formatDate(employee.created_at)}</td></tr>)}</tbody></table></div><Pagination page={data.meta.current_page} lastPage={data.meta.last_page} total={data.meta.total} onPageChange={setPage} /></> : <EmptyState title="No employees" description="Registered employee accounts will appear here." />}</section></div></RoleGate>;
}
