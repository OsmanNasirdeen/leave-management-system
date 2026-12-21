import type { ReactNode } from "react";
import { ProtectedLayout } from "@/components/protected-layout";

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return <ProtectedLayout>{children}</ProtectedLayout>;
}
