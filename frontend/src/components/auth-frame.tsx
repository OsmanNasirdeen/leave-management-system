import type { ReactNode } from "react";
import { CalendarCheck2 } from "lucide-react";

export function AuthFrame({ title, description, children, footer }: { title: string; description: string; children: ReactNode; footer: ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(420px,0.72fr)]">
      <section className="hidden border-r border-rule bg-[#eaf0f5] p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3 font-semibold"><span className="grid size-9 place-items-center rounded-lg bg-primary text-white"><CalendarCheck2 className="size-5" /></span>Leave Desk</div>
        <div className="max-w-xl"><p className="text-[2.6rem] font-semibold leading-[1.08] tracking-[-0.045em]">Time away, accounted for clearly.</p><p className="mt-5 max-w-md text-base leading-7 text-[#52616e]">Request leave, track allowances, and keep approvals moving in one shared workspace.</p></div>
        <p className="text-xs text-[#687785]">Employee leave management</p>
      </section>
      <section className="flex items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-9 flex items-center gap-2 font-semibold lg:hidden"><CalendarCheck2 className="size-5 text-primary" />Leave Desk</div>
          <h1 className="text-2xl font-semibold tracking-[-0.025em]">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
          <div className="mt-8">{children}</div>
          <div className="mt-7 text-sm text-muted">{footer}</div>
        </div>
      </section>
    </main>
  );
}
