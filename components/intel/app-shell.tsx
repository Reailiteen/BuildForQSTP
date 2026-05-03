"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Bell,
  Database,
  FileOutput,
  FileSearch,
  Globe,
  LayoutDashboard,
  Search,
  Settings,
  ShieldCheck,
} from "lucide-react";

const navItems = [
  { href: "/overview", label: "Overview", icon: LayoutDashboard },
  { href: "/incoming-reports", label: "Incoming Reports", icon: FileSearch },
  { href: "/news-monitor", label: "News Monitor", icon: Globe },
  { href: "/data-collection", label: "Data Collection", icon: Database },
  { href: "/sources", label: "Sources", icon: ShieldCheck },
  { href: "/validation-queue", label: "Validation Queue", icon: ShieldCheck },
  { href: "/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/exports", label: "Exports", icon: FileOutput },
  { href: "/settings", label: "Settings", icon: Settings },
];

const titleByPath: Record<string, string> = {
  "/overview": "Dashboard Overview",
  "/incoming-reports": "Incoming Reports",
  "/news-monitor": "News Monitor",
  "/data-collection": "Data Collection Form Builder",
  "/sources": "Sources & Reliability",
  "/validation-queue": "Validation Queue",
  "/analytics": "Analytics",
  "/exports": "Exports",
  "/settings": "Settings",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const pageTitle = titleByPath[pathname] ?? "Operations";

  return (
    <div className="grid min-h-screen grid-cols-[260px_1fr] bg-background">
      <aside className="flex flex-col border-r border-border bg-card">
        <div className="border-b border-border px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Workspace</p>
          <p className="mt-1 rounded-md border border-border bg-background px-2 py-1 text-sm font-medium">MENA Monitoring / Prod</p>
        </div>
        <nav className="space-y-1 p-2">
          {navItems.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm ${
                  active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
                href={item.href}
                key={item.href}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-border p-3 text-sm">
          <p className="font-medium">M. Alshorman</p>
          <p className="text-xs text-muted-foreground">Operations Admin</p>
        </div>
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-20 border-b border-border bg-background/95 px-6 py-3 backdrop-blur">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-lg font-semibold text-foreground">{pageTitle}</h1>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <div className="flex h-9 w-72 items-center gap-2 rounded-md border border-input bg-card px-3 text-sm text-muted-foreground">
                <Search className="h-4 w-4" />
                <span>Search reports, IDs, sources...</span>
                <kbd className="ml-auto rounded border px-1.5 py-0.5 text-[10px]">/</kbd>
              </div>
              <select className="h-9 rounded-md border border-input bg-card px-2 text-sm"><option>Last 24h</option></select>
              <select className="h-9 rounded-md border border-input bg-card px-2 text-sm"><option>All Sources</option></select>
              <select className="h-9 rounded-md border border-input bg-card px-2 text-sm"><option>All Statuses</option></select>
              <button className="h-9 rounded-md border border-border px-3 text-sm">Export</button>
              <button className="grid h-9 w-9 place-items-center rounded-md border border-border"><Bell className="h-4 w-4" /></button>
              <div className="grid h-9 w-9 place-items-center rounded-full bg-muted text-xs font-semibold">MA</div>
            </div>
          </div>
        </header>

        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
