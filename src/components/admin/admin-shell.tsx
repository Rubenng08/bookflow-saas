"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconCalendar, IconHome, IconList, IconSettings, IconUsers, IconSparkles } from "@/components/icons";
import { LogoutButton } from "@/components/site/logout-button";

const NAV = [
  { href: "/admin", label: "Resumen", icon: <IconHome className="h-4 w-4" /> },
  { href: "/admin/appointments", label: "Citas", icon: <IconCalendar className="h-4 w-4" /> },
  { href: "/admin/services", label: "Servicios", icon: <IconList className="h-4 w-4" /> },
  { href: "/admin/staff", label: "Equipo y horario", icon: <IconUsers className="h-4 w-4" /> },
  { href: "/admin/clients", label: "Clientes", icon: <IconUsers className="h-4 w-4" /> },
  { href: "/admin/settings", label: "Ajustes", icon: <IconSettings className="h-4 w-4" /> },
];

export function AdminShell({ businessName, children }: { businessName: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="mx-auto flex max-w-7xl">
        {/* Sidebar (desktop) */}
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
          <div className="flex h-16 items-center gap-2.5 border-b border-slate-100 px-5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 font-bold text-white">EV</span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{businessName}</p>
              <p className="text-xs text-slate-400">Panel de gestión</p>
            </div>
          </div>
          <nav className="flex-1 space-y-1 p-3">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive(item.href) ? "bg-teal-50 text-teal-800" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="border-t border-slate-100 p-3">
            <Link href="/" className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
              <IconSparkles className="h-4 w-4" /> Ver web pública
            </Link>
          </div>
        </aside>

        {/* Main */}
        <div className="min-w-0 flex-1">
          {/* Topbar (mobile) */}
          <div className="sticky top-0 z-30 border-b border-slate-200 bg-white lg:hidden">
            <div className="flex h-14 items-center justify-between px-4">
              <span className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-sm font-bold text-white">EV</span>
                <span className="truncate font-semibold text-slate-900">{businessName}</span>
              </span>
              <LogoutButton />
            </div>
            <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-2">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-sm font-medium ${
                    isActive(item.href) ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Topbar (desktop) */}
          <div className="hidden items-center justify-between border-b border-slate-200 bg-white px-6 py-3 lg:flex">
            <p className="text-sm text-slate-400">Panel de administración</p>
            <LogoutButton />
          </div>

          <main className="p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
