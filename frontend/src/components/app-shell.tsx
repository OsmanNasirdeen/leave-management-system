"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck2, ClipboardList, Gauge, LogOut, Menu, Scale, Tags, Users } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { cn, initials } from "@/lib/utils";
import type { Role } from "@/lib/types";

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: Gauge, roles: ["employee", "admin"] },
  { href: "/requests", label: "Leave requests", icon: ClipboardList, roles: ["employee", "admin"] },
  { href: "/balances", label: "Leave balances", icon: Scale, roles: ["employee"] },
  { href: "/employees", label: "Employees", icon: Users, roles: ["admin"] },
  { href: "/leave-types", label: "Leave types", icon: Tags, roles: ["admin"] },
] as const;

function Navigation({ role, close }: { role: Role; close?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="space-y-1">
      {navigation.filter((item) => (item.roles as readonly Role[]).includes(role)).map((item) => {
        const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
        return <Link key={item.href} href={item.href} onClick={close} className={cn("flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium text-[#52616e] hover:bg-[#edf1f5] hover:text-foreground", active && "bg-[#e4edf5] text-[#244968]")}><item.icon className="size-[18px]" />{item.label}</Link>;
      })}
    </nav>
  );
}

function Account({ compact = false }: { compact?: boolean }) {
  const { user, logout } = useAuth();
  if (!user) return null;
  return (
    <div className={cn("border-t border-rule pt-4", compact && "mt-6")}>
      <div className="flex items-center gap-3 px-2">
        <div className="grid size-9 shrink-0 place-items-center rounded-full bg-[#dfe8f0] text-xs font-semibold text-[#315e8a]">{initials(user.name)}</div>
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{user.name}</p><p className="truncate text-xs capitalize text-muted">{user.role}</p></div>
        <Button variant="ghost" size="icon" className="size-8" onClick={() => void logout()} title="Log out"><LogOut className="size-4" /><span className="sr-only">Log out</span></Button>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  if (!user) return null;
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[250px] flex-col border-r border-rule bg-white p-5 lg:flex">
        <Link href="/dashboard" className="mb-9 flex items-center gap-3 px-2 font-semibold"><span className="grid size-9 place-items-center rounded-lg bg-primary text-white"><CalendarCheck2 className="size-5" /></span>Leave Desk</Link>
        <Navigation role={user.role} />
        <div className="mt-auto"><Account /></div>
      </aside>
      <div className="lg:col-start-2">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-rule bg-white/95 px-4 backdrop-blur lg:hidden">
          <Link href="/dashboard" className="flex items-center gap-2 font-semibold"><CalendarCheck2 className="size-5 text-primary" />Leave Desk</Link>
          <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button variant="ghost" size="icon"><Menu className="size-5" /><span className="sr-only">Open navigation</span></Button></DialogTrigger><DialogContent className="left-auto right-0 top-0 flex h-full max-h-none w-[min(320px,90vw)] max-w-none translate-x-0 translate-y-0 flex-col rounded-none p-5"><DialogTitle className="mb-8 flex items-center gap-2"><CalendarCheck2 className="size-5 text-primary" />Leave Desk</DialogTitle><Navigation role={user.role} close={() => setOpen(false)} /><div className="mt-auto"><Account compact /></div></DialogContent></Dialog>
        </header>
        <main className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 sm:py-9 xl:px-10">{children}</main>
      </div>
    </div>
  );
}
