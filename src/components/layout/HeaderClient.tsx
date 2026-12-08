"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  BedDouble,
  BriefcaseBusiness,
  CircleHelp,
  ChevronDown,
  LogIn,
  Menu,
  Search,
  Share2,
  SlidersHorizontal,
  Sparkles,
  UserPlus,
  Wrench,
  X,
} from "lucide-react";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { DashboardTransitionLink } from "@/components/layout/DashboardTransitionLink";
import { FavoritesNavLink } from "@/components/favorites/FavoritesNavLink";
import { PwaInstallButton } from "@/components/shared/PwaInstallButton";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { getLocalityNavHref, getNavigationLocality, getLocalitySwitchHref, isAccommodationListingPath } from "./localityNavigation";
import type { PublicLocality } from "@/services/localityService";
import { cn } from "@/lib/utils";

type HeaderClientProps = {
  isAuthenticated: boolean;
  localities?: PublicLocality[];
};

export function HeaderClient(props: HeaderClientProps) {
  return <Suspense><HeaderContent {...props} /></Suspense>;
}

function HeaderContent({
  isAuthenticated,
  localities = [],
}: HeaderClientProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAccommodationOverlayOpen, setIsAccommodationOverlayOpen] = useState(false);
  const [detailHeaderPrice, setDetailHeaderPrice] = useState<string | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const citySlug = getNavigationLocality(pathname, useSearchParams().get("localidad"));
  const locality = localities.find(({ slug }) => slug === citySlug);
  const navHref = (href: string) => getLocalityNavHref(href, locality?.slug);

  useEffect(() => {
    function handleOverlayState(event: Event): void {
      const customEvent = event as CustomEvent<{ open?: boolean }>;
      setIsAccommodationOverlayOpen(Boolean(customEvent.detail?.open));
    }

    function handleDetailHeaderPrice(event: Event): void {
      const customEvent = event as CustomEvent<{ price?: string | null }>;
      setDetailHeaderPrice(customEvent.detail?.price ?? null);
    }

    window.addEventListener("descubre:accommodation-overlay-state", handleOverlayState);
    window.addEventListener("descubre:detail-header-price", handleDetailHeaderPrice);

    return () => {
      window.removeEventListener("descubre:accommodation-overlay-state", handleOverlayState);
      window.removeEventListener("descubre:detail-header-price", handleDetailHeaderPrice);
    };
  }, []);
  const isAccommodationsPage = isAccommodationListingPath(pathname);
  const isEstablishmentDetailPage = /^\/[^/]+\/establishments\/[^/]+\/?$/.test(pathname);

  async function shareCurrentPage(): Promise<void> {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url });
        return;
      }

      await navigator.clipboard.writeText(url);
      window.alert("Link copiado");
    } catch {
      // The user may cancel the native share sheet.
    }
  }

  function openAccommodationMobileFilter(view: "search" | "filters"): void {
    window.dispatchEvent(
      new CustomEvent("descubre:accommodation-filter", { detail: { view } }),
    );
  }

  function closeMenu(): void {
    setIsMenuOpen(false);
  }

  function brandWithLocality(className: string) {
    const homeHref = locality ? `/localidades/${encodeURIComponent(locality.slug)}` : "/";
    return <div className={cn("shrink-0", className)}>
      {locality ? <div className="flex items-center gap-2">
        <Link href={homeHref} aria-label="Ir al inicio de la localidad" onClick={closeMenu}>
          <BrandLogo compact markClassName="size-8 sm:size-9" />
        </Link>
        <div className="flex min-w-0 flex-col items-start">
          <Link href={homeHref} onClick={closeMenu}
            className="font-heading text-base font-bold uppercase leading-none tracking-[0.12em] text-[#0D2B45] sm:text-lg">
            Descubre
          </Link>
          <label className="relative inline-flex max-w-32 items-center gap-0.5 rounded-sm text-[10px] font-bold uppercase leading-tight tracking-wider text-[#168E8A] focus-within:ring-2 focus-within:ring-primary">
            <span aria-hidden="true" className="truncate">{locality.name}</span>
            <ChevronDown aria-hidden="true" className="size-3 shrink-0" />
            <select aria-label="Cambiar localidad" value={locality.slug} onChange={(event) => {
              closeMenu();
              router.push(getLocalitySwitchHref(pathname, event.target.value));
            }} className="absolute inset-0 size-full cursor-pointer opacity-0">
              {localities.map(({ id, name, slug }) => <option key={id} value={slug}>{name}</option>)}
            </select>
          </label>
        </div>
      </div> : <Link href={homeHref} aria-label="Ir al inicio" onClick={closeMenu}>
        <BrandLogo showLocality={false} />
      </Link>}
    </div>;
  }

  if (pathname === "/") return <header className="border-b border-border bg-card">
    <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
      {brandWithLocality("")}
      <Link href={isAuthenticated ? "/dashboard" : "/login"} className="text-sm font-bold text-primary">
        {isAuthenticated ? "Mi panel" : "Ingresar"}
      </Link>
    </div>
  </header>;

  return (
    <header className={cn("sticky top-0 z-50 border-b border-[#0D2B45]/10 bg-white/95 shadow-sm shadow-[#0D2B45]/5 backdrop-blur-xl", isAccommodationOverlayOpen && "hidden lg:block")}>
      <div className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {isAccommodationsPage ? (
          <>
            <div className="flex min-w-0 flex-1 items-center gap-2 lg:hidden">
              {brandWithLocality("")}

              <button
                type="button"
                onClick={() => openAccommodationMobileFilter("search")}
                className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-full border border-[#0D2B45]/10 bg-white px-3 text-left shadow-sm"
                aria-label="Buscar alojamientos"
              >
                <Search className="size-4 shrink-0 text-[#2CB7B2]" aria-hidden />
                <span className="truncate text-sm font-bold text-[#0D2B45]">Buscar alojamiento</span>
              </button>

              <button
                type="button"
                onClick={() => openAccommodationMobileFilter("filters")}
                className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[#0D2B45]/10 bg-white text-[#0D2B45] shadow-sm"
                aria-label="Abrir filtros"
              >
                <SlidersHorizontal className="size-5" aria-hidden />
              </button>
            </div>

            {brandWithLocality("hidden shrink-0 lg:block")}
          </>
        ) : (
          <>
            {brandWithLocality("shrink-0")}

            {isEstablishmentDetailPage ? (
              <div className="ml-auto flex shrink-0 items-center gap-2 xl:hidden">
                {detailHeaderPrice ? (
                  <div className="min-w-0 text-right leading-none">
                    <p className="text-[8px] font-extrabold uppercase tracking-[0.14em] text-[#0D2B45]/55 dark:text-white/55">
                      Desde
                    </p>
                    <p className="mt-1 whitespace-nowrap text-[15px] font-black text-[#2CB7B2]">
                      {detailHeaderPrice}
                    </p>
                    <p className="mt-1 text-[8px] font-semibold text-[#0D2B45]/55 dark:text-white/55">
                      por noche
                    </p>
                  </div>
                ) : null}

                <button
                  type="button"
                  onClick={shareCurrentPage}
                  className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#0D2B45]/10 bg-white text-[#0D2B45] shadow-sm transition hover:bg-[#2CB7B2]/10 hover:text-[#168E8A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2CB7B2] focus-visible:ring-offset-2 dark:border-white/15 dark:bg-white/5 dark:text-white"
                  aria-label="Compartir alojamiento"
                >
                  <Share2 className="size-4.5" aria-hidden />
                </button>
              </div>
            ) : null}
          </>
        )}

        {/* Desktop */}
        <nav className="hidden items-center gap-0.5 xl:flex">
          <NavLink
            href={navHref("/accommodations")}
            icon={BedDouble}
          >
            Alojamientos
          </NavLink>

          <NavLink
            href={navHref("/businesses")}
            icon={BriefcaseBusiness}
          >
            Negocios
          </NavLink>

          <NavLink
            href={navHref("/services")}
            icon={Wrench}
          >
            Servicios
          </NavLink>

          <NavLink
            href={navHref("/reta/promotions")}
            icon={Sparkles}
          >
            Promociones
          </NavLink>

          <NavLink href={navHref("/como-funciona")} icon={CircleHelp}>
            Cómo funciona
          </NavLink>

          <div className="ml-1">
            <FavoritesNavLink />
          </div>
        </nav>

        <div className="hidden items-center gap-1.5 xl:flex">
          <ThemeToggle compact />
          <PwaInstallButton compact />
          {isAuthenticated ? (
            <DashboardTransitionLink
              className="inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-[#0D2B45] transition-colors hover:bg-[#2CB7B2]/10 hover:text-[#168E8A]"
            />
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold text-[#0D2B45] transition-colors hover:bg-[#2CB7B2]/10 hover:text-[#168E8A]"
              >
                <LogIn
                  className="h-4 w-4 text-[#2CB7B2]"
                  aria-hidden
                />
                Ingresar
              </Link>

              <Link
                href="/pricing#planes"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#2CB7B2] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#249E9A] hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2CB7B2] focus-visible:ring-offset-2"
              >
                <UserPlus
                  className="h-4 w-4"
                  aria-hidden
                />
                Registrate
              </Link>
            </>
          )}
        </div>

        {/* Mobile button */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((current) => !current)}
          className="hidden"
          aria-label={
            isMenuOpen
              ? "Cerrar menú"
              : "Abrir menú"
          }
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? (
            <X className="h-5 w-5" aria-hidden />
          ) : (
            <Menu className="h-5 w-5" aria-hidden />
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="hidden">
          <nav className="mx-auto flex w-full max-w-7xl flex-col gap-1 px-4 py-4 sm:px-6">
            <MobileNavLink
              href={navHref("/accommodations")}
              icon={BedDouble}
              onClick={closeMenu}
            >
              Alojamientos
            </MobileNavLink>

            <MobileNavLink
              href={navHref("/businesses")}
              icon={BriefcaseBusiness}
              onClick={closeMenu}
            >
              Negocios
            </MobileNavLink>

            <MobileNavLink
              href={navHref("/services")}
              icon={Wrench}
              onClick={closeMenu}
            >
              Servicios
            </MobileNavLink>

            <MobileNavLink
              href={navHref("/reta/promotions")}
              icon={Sparkles}
              onClick={closeMenu}
            >
              Promociones
            </MobileNavLink>

            <MobileNavLink href={navHref("/como-funciona")} icon={CircleHelp} onClick={closeMenu}>
              Cómo funciona
            </MobileNavLink>

            <div
              onClick={closeMenu}
              className="rounded-xl px-3 py-2"
            >
              <FavoritesNavLink />
            </div>

            <div className="my-2 border-t border-[#0D2B45]/10" />

            <ThemeToggle />
            <PwaInstallButton onAfterClick={closeMenu} />

            {isAuthenticated ? (
              <DashboardTransitionLink
                onBeforeNavigate={closeMenu}
                className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[#0D2B45] transition-colors hover:bg-[#2CB7B2]/10 hover:text-[#168E8A]"
              />
            ) : (
              <>
                <MobileNavLink
                  href="/login"
                  icon={LogIn}
                  onClick={closeMenu}
                >
                  Ingresar
                </MobileNavLink>

                <Link
                  href="/pricing#planes"
                  onClick={closeMenu}
                  className="mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#2CB7B2] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#249E9A]"
                >
                  <UserPlus
                    className="h-4 w-4"
                    aria-hidden
                  />
                  Registrate
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

type NavLinkProps = {
  href: string;
  icon: React.ComponentType<{
    className?: string;
    "aria-hidden"?: boolean;
  }>;
  children: React.ReactNode;
};

function NavLink({
  href,
  icon: Icon,
  children,
}: NavLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex h-10 items-center gap-2 rounded-xl px-3",
        "text-sm font-semibold text-[#0D2B45]",
        "transition-colors hover:bg-[#2CB7B2]/10 hover:text-[#168E8A]",
      )}
    >
      <Icon
        className="h-4 w-4 text-[#2CB7B2] transition-colors group-hover:text-[#168E8A]"
        aria-hidden
      />

      {children}
    </Link>
  );
}

type MobileNavLinkProps = NavLinkProps & {
  onClick: () => void;
};

function MobileNavLink({
  href,
  icon: Icon,
  children,
  onClick,
}: MobileNavLinkProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="group flex min-h-11 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#0D2B45] transition-colors hover:bg-[#2CB7B2]/10 hover:text-[#168E8A]"
    >
      <Icon
        className="h-4 w-4 shrink-0 text-[#2CB7B2]"
        aria-hidden
      />

      <span>{children}</span>
    </Link>
  );
}
