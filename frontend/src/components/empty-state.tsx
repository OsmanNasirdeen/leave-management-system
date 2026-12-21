import type { ReactNode } from "react";
import { Inbox } from "lucide-react";

export function EmptyState({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return (
    <div className="flex min-h-52 flex-col items-center justify-center border border-dashed border-rule bg-white px-6 py-10 text-center">
      <div className="mb-4 grid size-10 place-items-center rounded-full bg-[#edf1f5] text-muted"><Inbox className="size-5" /></div>
      <h2 className="font-semibold">{title}</h2>
      <p className="mt-1 max-w-sm text-sm leading-6 text-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
