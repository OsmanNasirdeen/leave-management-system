"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import type { Role } from "@/lib/types";

export function RoleGate({ allow, children }: { allow: Role; children: ReactNode }) {
  const { user } = useAuth();
  const router = useRouter();
  useEffect(() => { if (user && user.role !== allow) router.replace("/dashboard"); }, [allow, router, user]);
  if (!user || user.role !== allow) return null;
  return children;
}
