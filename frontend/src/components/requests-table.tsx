import Link from "next/link";
import type { ReactNode } from "react";
import { Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/status-badge";
import type { LeaveRequest } from "@/lib/types";
import { formatDate } from "@/lib/utils";

export function RequestsTable({ requests, showEmployee, actions }: { requests: LeaveRequest[]; showEmployee?: boolean; actions?: (request: LeaveRequest) => ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="border-b border-rule bg-[#f8f9fb] text-xs font-medium text-muted">
          <tr>{showEmployee && <th className="px-4 py-3">Employee</th>}<th className="px-4 py-3">Leave type</th><th className="px-4 py-3">Dates</th><th className="px-4 py-3">Days</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Submitted</th><th className="px-4 py-3 text-right">Actions</th></tr>
        </thead>
        <tbody className="divide-y divide-rule">
          {requests.map((request) => <tr key={request.id} className="bg-white hover:bg-[#fafbfc]">{showEmployee && <td className="px-4 py-3.5"><p className="font-medium">{request.employee.name}</p><p className="mt-0.5 text-xs text-muted">{request.employee.email}</p></td>}<td className="px-4 py-3.5 font-medium">{request.leave_type.name}</td><td className="px-4 py-3.5"><p>{formatDate(request.start_date)}</p><p className="mt-0.5 text-xs text-muted">to {formatDate(request.end_date)}</p></td><td className="px-4 py-3.5 tabular-nums">{request.duration_days}</td><td className="px-4 py-3.5"><StatusBadge status={request.status} /></td><td className="px-4 py-3.5 text-muted">{formatDate(request.created_at)}</td><td className="px-4 py-3.5"><div className="flex justify-end gap-2"><Button asChild variant="ghost" size="sm"><Link href={`/requests/${request.id}`}><Eye className="size-4" />View</Link></Button>{actions?.(request)}</div></td></tr>)}
        </tbody>
      </table>
    </div>
  );
}
