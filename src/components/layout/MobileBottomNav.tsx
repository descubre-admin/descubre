"use client";

import Link from "next/link";
import { getLocalityNavHref, getNavigationLocality, isAccommodationListingPath } from "./localityNavigation";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import {
  BedDouble,
  BriefcaseBusiness,
  CircleHelp,
  Heart,
  Home,
  Menu,
  Search,
  Sparkles,
  Store,
  UserRound,
  Wrench,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";

const menuItems = [
  { href: "/accommodations", label: "Alojamientos", icon: BedDouble },
  { href: "/businesses", label: "Negocios", icon: BriefcaseBusiness },
  { href: "/services", label: "Servicios", icon: Wrench },
  { href: "/reta/promotions", label: "Promociones", icon: Sparkles },
  { href: "/como-funciona", label: "Cómo funciona", icon: CircleHelp },
  { href: "/pricing#planes", label: "Publicá en Descubre", icon: Store },
];

export function MobileBottomNav() {
  return <Suspense><MobileNavigation /></Suspense>;
}

function MobileNavigation() {
  const pathname = usePathname();
  const citySlug = getNavigationLocality(pathname, useSearchParams().get("localidad"));
  const navHref = (href: string) => getLocalityNavHref(href, citySlug);
  const [open, setOpen] = useState(false);
  const [isAccommodationOverlayOpen, setIsAccommodationOverlayOpen] = useState(false);

  useEffect(() => {
    function handleOverlayState(event: Event): void {
      const customEvent = event as CustomEvent<{ open?: boolean }>;
      const nextOpen = Boolean(customEvent.detail?.open);
      setIsAccommodationOverlayOpen(nextOpen);
      if (nextOpen) setOpen(false);
    }

    window.addEventListener("descubre:accommodation-overlay-state", handleOverlayState);
    return () => window.removeEventListener("descubre:accommodation-overlay-state", handleOverlayState);
  }, []);

  const baseItem =
    "relative flex min-w-0 flex-col items-center justify-center gap-1 px-1 py-2 text-[10px] font-semibold transition-colors";

  if (isAccommodationOverlayOpen && isAccommodationListingPath(pathname)) {
    return null;
  }

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 bg-[#07131f]/60 backdrop-blur-[1px] xl:hidden"
        />
      )}

      {open && (
        <div className="fixed inset-x-0 bottom-[86px] z-50 flex flex-col items-center gap-2.5 px-6 xl:hidden">
          {menuItems.map(({ href, label, icon: Icon }, index) => (
            <Link
              key={href}
              href={navHref(href)}
              onClick={() => setOpen(false)}
              className="flex min-h-12 w-full max-w-[280px] items-center gap-4 rounded-full bg-white px-5 py-3 font-semibold text-[#0D2B45] shadow-[0_8px_24px_rgba(0,0,0,.18)] transition hover:text-[#168E8A] dark:bg-card dark:text-foreground dark:ring-1 dark:ring-border/70 animate-[menuRise_.28s_ease-out_both]"
              style={{ animationDelay: `${index * 35}ms` }}
            >
              <Icon className="h-5 w-5 shrink-0 text-[#168E8A]" aria-hidden />
              <span className="flex-1 text-center pr-5">{label}</span>
            </Link>
          ))}
        </div>
      )}

      <nav
        aria-label="Navegación móvil"
        className="fixed inset-x-0 bottom-0 z-50 border-t border-[#0D2B45]/10 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_32px_rgba(13,43,69,0.10)] backdrop-blur-xl dark:border-border dark:bg-card/95 xl:hidden"
      >
        <div className="mx-auto grid min-h-[74px] max-w-lg grid-cols-5 px-1">
          <Link
            href={citySlug ? `/localidades/${encodeURIComponent(citySlug)}` : "/"}
            onClick={() => setOpen(false)}
            className={cn(
              baseItem,
              pathname === "/" ? "text-[#168E8A]" : "text-[#0D2B45]/75 dark:text-muted-foreground",
            )}
          >
            <Home className="h-[22px] w-[22px]" aria-hidden />
            <span>Inicio</span>
          </Link>

          <Link
            href={navHref("/search")}
            onClick={() => setOpen(false)}
            className={cn(
              baseItem,
              pathname.startsWith("/search")
                ? "text-[#168E8A]"
                : "text-[#0D2B45]/75 dark:text-muted-foreground",
            )}
          >
            <Search className="h-[22px] w-[22px]" aria-hidden />
            <span>Buscar</span>
          </Link>

          <div className="relative flex items-center justify-center">
            <button
              type="button"
              aria-expanded={open}
              aria-label={open ? "Cerrar menú" : "Abrir menú"}
              onClick={() => setOpen((value) => !value)}
              className="absolute -top-5 flex size-[58px] items-center justify-center rounded-full border-4 border-white bg-[#168E8A] text-white shadow-lg transition-transform active:scale-95 dark:border-card"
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

          <Link
            href="/favorites"
            onClick={() => setOpen(false)}
            className={cn(
              baseItem,
              pathname.startsWith("/favorites")
                ? "text-[#168E8A]"
                : "text-[#0D2B45]/75 dark:text-muted-foreground",
            )}
          >
            <Heart className="h-[22px] w-[22px]" aria-hidden />
            <span>Favoritos</span>
          </Link>

          <Link
            href="/me"
            onClick={() => setOpen(false)}
            className={cn(
              baseItem,
              pathname.startsWith("/me")
                ? "text-[#168E8A]"
                : "text-[#0D2B45]/75 dark:text-muted-foreground",
            )}
          >
            <UserRound className="h-[22px] w-[22px]" aria-hidden />
            <span>Yo</span>
          </Link>
        </div>
      </nav>
    </>
  );
}
