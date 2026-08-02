"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BedDouble,
  CalendarDays,
  Home,
  LogOut,
  Megaphone,
  PlusCircle,
  Settings,
  Store,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type DashboardSidebarProps = {
  userName?: string | null;
};

type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
};

type NavigationSection = {
  section: string;
  items: NavigationItem[];
};

type NavigationEntry =
  | NavigationItem
  | NavigationSection;

const navigation: NavigationEntry[] = [
  {
    label: "Inicio",
    href: "/dashboard",
    icon: Home,
  },
  {
    section: "COMERCIOS",
    items: [
      {
        label: "Mis comercios",
        href: "/dashboard/commercios",
        icon: Store,
      },
      {
        label: "Nuevo comercio",
        href: "/dashboard/establishments/new?category=businesses",
        icon: PlusCircle,
      },
    ],
  },
  {
    section: "ALOJAMIENTOS",
    items: [
      {
        label: "Mis alojamientos",
        href: "/dashboard/alojamientos",
        icon: BedDouble,
      },
      {
        label: "Nuevo alojamiento",
        href: "/dashboard/establishments/new?category=accommodations",
        icon: PlusCircle,
      },
      {
        label: "Calendario",
        href: "/dashboard/calendar",
        icon: CalendarDays,
      },
    ],
  },
  {
    section: "PROMOCIONES",
    items: [
      {
        label: "Mis promociones",
        href: "/dashboard/promotions",
        icon: Megaphone,
      },
      {
        label: "Nueva promoción",
        href: "/dashboard/promotions/new",
        icon: PlusCircle,
      },
    ],
  },
];

export function DashboardSidebar({
  userName,
}: DashboardSidebarProps) {
  const pathname = usePathname();

  function isCurrentPath(href: string): boolean {
    const [path] = href.split("?");

    if (path === "/dashboard") {
      return pathname === path;
    }

    return pathname === path || pathname.startsWith(`${path}/`);
  }

  return (
    <aside className="sticky top-0 flex h-screen w-72 flex-col overflow-y-auto border-r border-white/10 bg-[#0D2B45] px-4 py-6 text-white">
      <div className="px-3">
        <Link
          href="/"
          className="text-2xl font-bold tracking-tight text-white"
        >
          Descubre
        </Link>

        <p className="mt-1 text-sm text-white/60">
          Tu lugar, todo el año
        </p>
      </div>

      <nav className="mt-8 flex-1 space-y-6">
        {navigation.map((entry) => {
          if (!("section" in entry)) {
            const Icon = entry.icon;
            const isActive = isCurrentPath(entry.href);

            return (
              <Link
                key={entry.href}
                href={entry.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  isActive
                    ? "bg-[#127D8B] text-white shadow-sm"
                    : "text-white/75 hover:bg-white/10 hover:text-white",
                )}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {entry.label}
              </Link>
            );
          }

          return (
            <div key={entry.section}>
              <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-[#2CB7B2]">
                {entry.section}
              </p>

              <div className="space-y-1">
                {entry.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    isCurrentPath(item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                        isActive
                          ? "bg-[#127D8B] text-white shadow-sm"
                          : "text-white/75 hover:bg-white/10 hover:text-white",
                      )}
                    >
                      <Icon className="h-5 w-5 shrink-0" />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-white/10 pt-4">
        {userName ? (
          <p className="mb-3 truncate px-3 text-sm text-white/60">
            {userName}
          </p>
        ) : null}

        <Link
          href="/dashboard/settings"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/75 transition hover:bg-white/10 hover:text-white"
        >
          <Settings className="h-5 w-5 shrink-0" />
          Configuración
        </Link>

        <button
          type="button"
          className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/75 transition hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-5 w-5 shrink-0" />
          Cerrar sesión
        </button>
      </div>
    </aside>
  );
}