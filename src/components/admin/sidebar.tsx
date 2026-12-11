"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/brand-logo";
import { usePathname } from "next/navigation";
import { Briefcase, Hammer, Inbox, LayoutDashboard, LogOut, Package, Settings, Truck, ExternalLink } from "lucide-react";
import { logout } from "@/app/admin/actions";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";
import { NavPending } from "./nav-pending";

const NAV = [
  { href: "/admin", label: "Inicio", icon: LayoutDashboard, exact: true },
  { href: "/admin/usados", label: "Usados", icon: Truck },
  { href: "/admin/trabajos", label: "Trabajos entregados", icon: Hammer },
  { href: "/admin/catalogo", label: "Catálogo", icon: Package },
  { href: "/admin/consultas", label: "Consultas", icon: Inbox },
  { href: "/admin/postulaciones", label: "Postulaciones", icon: Briefcase },
  { href: "/admin/ajustes", label: "Ajustes del sitio", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="border-b border-line bg-ink-2 lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:border-b-0 lg:border-r">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-5 py-4 lg:py-6">
          <Link href="/admin" className="flex items-center gap-3 text-white" aria-label="Panel Graas">
            <BrandLogo className="h-9 w-auto" />
            <span className="rounded-md bg-brand/15 px-1.5 py-0.5 text-[0.6rem] font-bold tracking-[0.2em] text-brand">PANEL</span>
          </Link>
          <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <form action={logout}>
            <button className="grid size-10 place-items-center rounded-xl border border-line text-muted" aria-label="Cerrar sesión">
              <LogOut className="size-4" />
            </button>
          </form>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3 lg:pb-0 [scrollbar-width:none]">
          {NAV.map(({ href, label, icon: Icon, exact }) => {
            const active = exact ? pathname === href : pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex shrink-0 items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition",
                  active ? "bg-brand text-on-brand" : "text-muted hover:bg-panel-2 hover:text-white",
                )}
              >
                <NavPending icon={<Icon className="size-4" />} />
                {label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto hidden space-y-1 p-3 lg:block">
          <div className="px-1 pb-2">
            <ThemeToggle className="w-full justify-between [&>button]:flex-1 [&>button]:justify-center" />
          </div>
          <Link href="/" target="_blank" className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-muted hover:bg-panel-2 hover:text-white">
            <ExternalLink className="size-4" /> Ver sitio
          </Link>
          <form action={logout}>
            <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-muted hover:bg-panel-2 hover:text-white">
              <LogOut className="size-4" /> Cerrar sesión
            </button>
          </form>
          <p className="px-4 pt-3 text-[0.65rem] text-dim">
            Desarrollado por <a href="https://www.lelldigital.com" target="_blank" rel="noopener" className="hover:text-white">Lell Digital</a>
          </p>
        </div>
      </div>
    </aside>
  );
}
