"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  BedDouble,
  ChartNoAxesColumn,
  BriefcaseBusiness,
  Banknote,
  CalendarDays,
  CreditCard,
  Home,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Megaphone,
  Menu,
  PlusCircle,
  PackageSearch,
  Utensils,
  Tags,
  Settings,
  Store,
  Users,
  Wrench,
  WalletCards,
  X,
} from "lucide-react";

import { logout } from "@/actions/authActions";
import { cn } from "@/lib/utils";
import type { EstablishmentCategory } from "@/lib/pricing";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

type DashboardMobileMenuProps = {
  userName?: string | null;
  isAdmin?: boolean;
  allowedCategories?: EstablishmentCategory[];
};

export function DashboardMobileMenu({
  userName,
  isAdmin = false,
  allowedCategories = [],
}: DashboardMobileMenuProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [open, setOpen] = useState(false);

  const currentSection = searchParams.get("section") ?? "inicio";
  const canUsePromotions = isAdmin || allowedCategories.length > 0;


  const managementItems = [
    { href: "/dashboard/statistics", label: "Estadísticas", icon: ChartNoAxesColumn },
    ...(isAdmin || allowedCategories.includes("accommodations")
      ? [
          {
            href: "/dashboard/traveler-requests",
            label: "Solicitudes de viajeros",
            icon: CalendarDays,
          },
          {
            href: "/dashboard?section=alojamientos",
            label: "Mis alojamientos",
            icon: BedDouble,
          },
          {
            href: "/dashboard?section=disponibilidad",
            label: "Disponibilidad",
            icon: CalendarDays,
          },
          {
            href: "/dashboard/portfolio",
            label: "Mi portafolio",
            icon: BriefcaseBusiness,
          },
        ]
      : []),
    ...(isAdmin || allowedCategories.includes("businesses")
      ? [
          {
            href: "/dashboard?section=comercios",
            label: "Mis comercios",
            icon: Store,
          },
          {
            href: "/dashboard/catalog",
            label: "Catálogo",
            icon: PackageSearch,
          },
          {
            href: "/dashboard/menu",
            label: "Menú digital",
            icon: Utensils,
          },
          {
            href: "/dashboard/offers",
            label: "Ofertas",
            icon: Tags,
          },
          {
            href: "/dashboard/qr",
            label: "Mi QR",
            icon: PackageSearch,
          },
        ]
      : []),
    ...(isAdmin || allowedCategories.includes("services")
      ? [
          {
            href: "/dashboard?section=servicios",
            label: "Mis servicios",
            icon: Wrench,
          },
        ]
      : []),
    {
      href: "/dashboard/community",
      label: "Ideas y novedades",
      icon: Lightbulb,
    },
    ...(!isAdmin ? [{ href: "/dashboard?section=plan", label: "Mi plan", icon: WalletCards }] : []),
    ...(isAdmin
      ? [
          { href: "/dashboard/admin", label: "Control general", icon: LayoutDashboard },
          { href: "/dashboard/admin/accounts", label: "Cuentas", icon: Users },
          { href: "/dashboard/admin/transfers", label: "Transferencias", icon: Banknote },
          { href: "/dashboard/admin/subscriptions", label: "Suscripciones", icon: CreditCard },
        ]
      : []),
  ];

  const baseItem =
    "relative flex min-w-0 flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-semibold transition-colors";

  const isHome = pathname === "/dashboard" && currentSection === "inicio";
  const isPromotions =
    pathname === "/dashboard" && currentSection === "promociones";
  const isSettings =
    pathname === "/dashboard" && currentSection === "configuracion";
  const isPublishing = pathname.startsWith("/dashboard/establishments/new");

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur dark:border-border dark:bg-card/95 lg:hidden">
        <Link href="/" className="min-w-0">
          <p className="truncate text-lg font-bold tracking-tight text-[#0D2B45] dark:text-foreground">
            Descubre
          </p>
          <p className="truncate text-xs text-slate-500 dark:text-muted-foreground">
            Panel de gestión{userName ? ` · ${userName}` : ""}
          </p>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle compact />
          <span className="rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
            Gestión
          </span>
        </div>
      </header>

      {open ? (
        <button
          type="button"
          aria-label="Cerrar menú del panel"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-[#07131f]/60 backdrop-blur-[1px] lg:hidden"
        />
      ) : null}

      {open ? (
        <div className="fixed inset-x-0 bottom-[88px] z-50 flex max-h-[calc(100dvh-120px)] flex-col items-center gap-2.5 overflow-y-auto px-6 py-2 lg:hidden">
          {managementItems.map(({ href, label, icon: Icon }, index) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="flex min-h-12 w-full max-w-[290px] shrink-0 items-center gap-4 rounded-full bg-white px-5 py-3 font-semibold text-[#0D2B45] shadow-[0_8px_24px_rgba(0,0,0,.18)] transition hover:text-primary dark:bg-card dark:text-foreground dark:ring-1 dark:ring-border/70 animate-[menuRise_.28s_ease-out_both]"
              style={{ animationDelay: `${index * 35}ms` }}
            >
              <Icon className="h-5 w-5 shrink-0 text-primary" aria-hidden />
              <span className="flex-1 text-center pr-5">{label}</span>
            </Link>
          ))}

          <form action={logout} className="w-full max-w-[290px] shrink-0">
            <button
              type="submit"
              className="flex min-h-12 w-full items-center gap-4 rounded-full bg-white px-5 py-3 font-semibold text-[#0D2B45] shadow-[0_8px_24px_rgba(0,0,0,.18)] transition hover:text-primary dark:bg-card dark:text-foreground dark:ring-1 dark:ring-border/70 animate-[menuRise_.28s_ease-out_both]"
              style={{ animationDelay: `${managementItems.length * 35}ms` }}
            >
              <LogOut className="h-5 w-5 shrink-0 text-primary" aria-hidden />
              <span className="flex-1 text-center pr-5">Cerrar sesión</span>
            </button>
          </form>
        </div>
      ) : null}

      <nav
        aria-label="Navegación móvil del panel"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-[#0D2B45]/10 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_32px_rgba(13,43,69,0.10)] backdrop-blur-xl dark:border-border dark:bg-card/95 lg:hidden"
      >
        <div className="mx-auto grid min-h-[74px] max-w-lg grid-cols-5 px-1">
          <Link
            href="/dashboard"
            className={cn(baseItem, isHome ? "text-primary" : "text-[#0D2B45]/75 dark:text-muted-foreground")}
          >
            <Home className="h-[22px] w-[22px]" aria-hidden />
            <span>Inicio</span>
          </Link>

          <Link
            href="/dashboard/establishments/new"
            className={cn(baseItem, isPublishing ? "text-primary" : "text-[#0D2B45]/75 dark:text-muted-foreground")}
          >
            <PlusCircle className="h-[22px] w-[22px]" aria-hidden />
            <span>Publicar</span>
          </Link>

          <div className="relative flex items-center justify-center">
            <button
              type="button"
              aria-expanded={open}
              aria-label={open ? "Cerrar menú del panel" : "Abrir menú del panel"}
              onClick={() => setOpen((value) => !value)}
              className="absolute -top-5 flex size-[58px] items-center justify-center rounded-full border-4 border-white bg-[#0D2B45] text-white shadow-lg transition-transform active:scale-95 dark:border-card dark:bg-primary dark:text-primary-foreground"
            >
              {open ? (
                <X className="h-7 w-7" aria-hidden />
              ) : (
                <Menu className="h-7 w-7" aria-hidden />
              )}
            </button>
            <span className="mt-9 text-[10px] font-semibold text-[#0D2B45]/75 dark:text-muted-foreground">
              Menú
            </span>
          </div>

          {canUsePromotions ? (
            <Link
              href="/dashboard?section=promociones"
              className={cn(baseItem, isPromotions ? "text-primary" : "text-[#0D2B45]/75 dark:text-muted-foreground")}
            >
              <Megaphone className="h-[22px] w-[22px]" aria-hidden />
              <span>Promos</span>
            </Link>
          ) : (
            <Link href="/dashboard/community" className={cn(baseItem, pathname.startsWith("/dashboard/community") ? "text-primary" : "text-[#0D2B45]/75 dark:text-muted-foreground")}>
              <Lightbulb className="h-[22px] w-[22px]" aria-hidden />
              <span>Comunidad</span>
            </Link>
          )}

          <Link
            href="/dashboard?section=configuracion"
            className={cn(baseItem, isSettings ? "text-primary" : "text-[#0D2B45]/75 dark:text-muted-foreground")}
          >
            <Settings className="h-[22px] w-[22px]" aria-hidden />
            <span>Cuenta</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
