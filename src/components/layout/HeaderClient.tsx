"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BedDouble,
  BriefcaseBusiness,
  CircleHelp,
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
import { cn } from "@/lib/utils";

type HeaderClientProps = {
  isAuthenticated: boolean;
};

export function HeaderClient({
  isAuthenticated,
}: HeaderClientProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAccommodationOverlayOpen, setIsAccommodationOverlayOpen] = useState(false);
  const [detailHeaderPrice, setDetailHeaderPrice] = useState<string | null>(null);
  const pathname = usePathname();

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
  const isAccommodationsPage = pathname === "/accommodations";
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

  return (
    <header className={cn("sticky top-0 z-50 border-b border-[#0D2B45]/10 bg-white/95 shadow-sm shadow-[#0D2B45]/5 backdrop-blur-xl", isAccommodationOverlayOpen && "hidden lg:block")}>
      <div className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {isAccommodationsPage ? (
          <>
            <div className="flex min-w-0 flex-1 items-center gap-2 lg:hidden">
              <Link
                href="/"
                onClick={closeMenu}
                className="shrink-0"
                aria-label="Ir al inicio"
              >
                <BrandLogo compact markClassName="size-9" />
              </Link>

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

            <Link
              href="/"
              onClick={closeMenu}
              className="hidden shrink-0 lg:block"
              aria-label="Ir al inicio"
            >
              <BrandLogo />
            </Link>
          </>
        ) : (
          <>
            <Link
              href="/"
              onClick={closeMenu}
              className="shrink-0"
              aria-label="Ir al inicio"
            >
              <BrandLogo />
            </Link>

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
            href="/accommodations"
            icon={BedDouble}
          >
            Alojamientos
          </NavLink>

          <NavLink
            href="/businesses"
            icon={BriefcaseBusiness}
          >
            Negocios
          </NavLink>

          <NavLink
            href="/services"
            icon={Wrench}
          >
            Servicios
          </NavLink>

          <NavLink
            href="/reta/promotions"
            icon={Sparkles}
          >
            Promociones
          </NavLink>

          <NavLink href="/como-funciona" icon={CircleHelp}>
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
              href="/accommodations"
              icon={BedDouble}
              onClick={closeMenu}
            >
              Alojamientos
            </MobileNavLink>

            <MobileNavLink
              href="/businesses"
              icon={BriefcaseBusiness}
              onClick={closeMenu}
            >
              Negocios
            </MobileNavLink>

            <MobileNavLink
              href="/services"
              icon={Wrench}
              onClick={closeMenu}
            >
              Servicios
            </MobileNavLink>

            <MobileNavLink
              href="/reta/promotions"
              icon={Sparkles}
              onClick={closeMenu}
            >
              Promociones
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