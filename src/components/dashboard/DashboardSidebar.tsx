"use client";

import Link from "next/link";
import {
  usePathname,
  useSearchParams,
} from "next/navigation";
import {
  BedDouble,
  ChartNoAxesColumn,
  Banknote,
  CalendarDays,
  CreditCard,
  Home,
  LogOut,
  Megaphone,
  Settings,
  LayoutDashboard,
  Store,
  Wrench,
  Lightbulb,
  Users,
  BriefcaseBusiness,
  PackageSearch,
  Utensils,
  Tags,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { logout } from "@/actions/authActions";
import { cn } from "@/lib/utils";
import type { EstablishmentCategory } from "@/lib/pricing";
import { ThemeToggle } from "@/components/layout/ThemeToggle";

type DashboardSidebarProps = {
  userName?: string | null;
  isAdmin?: boolean;
  allowedCategories?: EstablishmentCategory[];
};

type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  section: string;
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
    section: "inicio",
  },
  {
    label: "Estadísticas",
    href: "/dashboard/statistics",
    icon: ChartNoAxesColumn,
    section: "estadisticas",
  },
  {
    section: "COMERCIOS",
    items: [
      {
        label: "Mis comercios",
        href: "/dashboard?section=comercios",
        icon: Store,
        section: "comercios",
      },
      {
        label: "Catálogo",
        href: "/dashboard/catalog",
        icon: PackageSearch,
        section: "catalogo",
      },
      {
        label: "Menú digital",
        href: "/dashboard/menu",
        icon: Utensils,
        section: "menu-digital",
      },
      {
        label: "Ofertas",
        href: "/dashboard/offers",
        icon: Tags,
        section: "ofertas",
      },
      {
        label: "Mi QR",
        href: "/dashboard/qr",
        icon: PackageSearch,
        section: "qr",
      },
    ],
  },
  {
    section: "SERVICIOS",
    items: [
      {
        label: "Mis servicios",
        href: "/dashboard?section=servicios",
        icon: Wrench,
        section: "servicios",
      },
    ],
  },
  {
    section: "ALOJAMIENTOS",
    items: [
      {
        label: "Solicitudes de viajeros",
        href: "/dashboard/traveler-requests",
        icon: CalendarDays,
        section: "traveler-requests",
      },
      {
        label: "Mis alojamientos",
        href: "/dashboard?section=alojamientos",
        icon: BedDouble,
        section: "alojamientos",
      },
      {
        label: "Disponibilidad",
        href: "/dashboard?section=disponibilidad",
        icon: CalendarDays,
        section: "disponibilidad",
      },
      {
        label: "Mi portafolio",
        href: "/dashboard/portfolio",
        icon: BriefcaseBusiness,
        section: "portafolio",
      },
    ],
  },
  {
    section: "COMUNIDAD",
    items: [
      {
        label: "Ideas y novedades",
        href: "/dashboard/community",
        icon: Lightbulb,
        section: "comunidad",
      },
    ],
  },
  {
    section: "PROMOCIONES",
    items: [
      {
        label: "Mis promociones",
        href: "/dashboard?section=promociones",
        icon: Megaphone,
        section: "promociones",
      },
    ],
  },
];

export function DashboardSidebar({
  userName,
  isAdmin = false,
  allowedCategories = [],
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const currentSection =
    searchParams.get("section") ?? "inicio";

  function isCurrentItem(
    item: NavigationItem,
  ): boolean {
    const [itemPath] = item.href.split("?");

    if (
      item.section === "menu-digital" &&
      (pathname === "/dashboard/menu" || pathname.startsWith("/dashboard/menu/"))
    ) {
      return true;
    }

    if (
      item.section === "catalogo" &&
      (pathname === "/dashboard/catalog" ||
        /^\/dashboard\/establishments\/[^/]+\/catalog(?:\/|$)/.test(pathname))
    ) {
      return true;
    }

    if (
      item.section === "ofertas" &&
      (pathname === "/dashboard/offers" || pathname.startsWith("/dashboard/offers/"))
    ) {
      return true;
    }

    if (itemPath === "/dashboard") {
      return (
        pathname === "/dashboard" &&
        currentSection === item.section
      );
    }

    return (
      pathname === itemPath ||
      pathname.startsWith(`${itemPath}/`)
    );
  }

  function canShowNavigationSection(section: string): boolean {
    if (isAdmin) {
      return true;
    }

    if (section === "COMERCIOS") {
      return allowedCategories.includes("businesses");
    }

    if (section === "SERVICIOS") {
      return allowedCategories.includes("services");
    }

    if (section === "ALOJAMIENTOS") {
      return allowedCategories.includes("accommodations");
    }

    if (section === "PROMOCIONES") {
      return allowedCategories.length > 0;
    }

    return true;
  }

  function renderNavigationItem(
    item: NavigationItem,
  ) {
    const Icon = item.icon;
    const isActive = isCurrentItem(item);

    return (
      <Link
        key={item.href}
        href={item.href}
        className={cn(
          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
          isActive
            ? "bg-primary text-primary-foreground shadow-sm"
            : "text-white/75 hover:bg-white/10 hover:text-white",
        )}
      >
        <Icon className="h-5 w-5 shrink-0" />
        {item.label}
      </Link>
    );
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
          if (!("items" in entry)) {
            return renderNavigationItem(entry);
          }

          if (!canShowNavigationSection(entry.section)) {
            return null;
          }

          return (
            <div key={entry.section}>
              <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-primary">
                {entry.section}
              </p>

              <div className="space-y-1">
                {entry.items.map(
                  renderNavigationItem,
                )}
              </div>
            </div>
          );
        })}
      </nav>

      <div className="border-t border-white/10 pt-4">
        <div className="mb-3 rounded-xl bg-white/5 text-white [&_button]:text-white [&_button:hover]:bg-white/10">
          <ThemeToggle />
        </div>
        {userName ? (
          <p className="mb-3 truncate px-3 text-sm text-white/60">
            {userName}
          </p>
        ) : null}

        {isAdmin ? (
          <div className="mb-2 space-y-1">
            {[
              { href: "/dashboard/admin", label: "Control general", icon: LayoutDashboard, exact: true },
              { href: "/dashboard/admin/accounts", label: "Cuentas", icon: Users },
              { href: "/dashboard/admin/transfers", label: "Transferencias", icon: Banknote },
              { href: "/dashboard/admin/subscriptions", label: "Suscripciones", icon: CreditCard },
            ].map(({ href, label, icon: Icon, exact }) => {
              const active = exact ? pathname === href : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-white/75 hover:bg-white/10 hover:text-white",
                  )}
                >
                  <Icon className="h-5 w-5 shrink-0" />
                  {label}
                </Link>
              );
            })}
          </div>
        ) : null}

        {!isAdmin ? (
          <Link
            href="/dashboard?section=plan"
            className={cn(
              "mb-1 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
              pathname === "/dashboard" && currentSection === "plan"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-white/75 hover:bg-white/10 hover:text-white",
            )}
          >
            <CreditCard className="h-5 w-5 shrink-0" />
            Mi plan
          </Link>
        ) : null}

        <Link
          href="/dashboard?section=configuracion"
          className={cn(
            "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition",
            pathname === "/dashboard" &&
              currentSection ===
                "configuracion"
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-white/75 hover:bg-white/10 hover:text-white",
          )}
        >
          <Settings className="h-5 w-5 shrink-0" />
          Configuración
        </Link>

        <form action={logout}>
          <button
            type="submit"
            className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/75 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            Cerrar sesión
          </button>
        </form>
      </div>
    </aside>
  );
}
