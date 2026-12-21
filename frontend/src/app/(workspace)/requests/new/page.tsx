"use client";

import { LeaveRequestForm } from "@/components/leave-request-form";
import { PageHeader } from "@/components/page-header";
import { RoleGate } from "@/components/role-gate";

export default function NewRequestPage() {
  return <RoleGate allow="employee"><div className="mx-auto max-w-3xl space-y-7"><PageHeader title="Request leave" description="Choose your dates and leave type. The backend will confirm balance and overlapping requests." /><section className="border border-rule bg-white p-5 sm:p-7"><LeaveRequestForm /></section></div></RoleGate>;
}
