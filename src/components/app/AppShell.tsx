"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/ui/Logo";
import { Icons, type IconName } from "@/components/ui/Icon";

const nav: { href: string; label: string; icon: IconName }[] = [
  { href: "/dashboard", label: "Projects", icon: "cube" },
  { href: "/dashboard/analytics", label: "Analytics", icon: "chart" },
  { href: "/dashboard/team", label: "Team", icon: "users" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-white/5 px-4 py-5 md:flex">
        <div className="px-2">
          <Logo />
        </div>
        <nav className="mt-8 flex flex-col gap-1">
          {nav.map((n) => {
            const Icon = Icons[n.icon];
            const active = pathname === n.href;
            return (
              <Link
                key={n.href}
                href={n.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                  active ? "bg-white/10 text-white" : "text-white/55 hover:bg-white/5 hover:text-white"
                }`}
              >
                <Icon size={18} /> {n.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto">
          <div className="glass rounded-2xl p-4">
            <p className="text-sm font-medium">Professional</p>
            <p className="mt-1 text-xs text-white/45">28 / 50 projects used</p>
            <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[56%] rounded-full bg-accent" />
            </div>
            <button className="btn-ghost mt-3 w-full text-xs">Manage plan</button>
          </div>
        </div>
      </aside>

      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
