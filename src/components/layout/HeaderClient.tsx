"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BedDouble,
  BriefcaseBusiness,
  LogIn,
  Menu,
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

  function closeMenu(): void {
    setIsMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#0D2B45]/10 bg-white/95 shadow-sm shadow-[#0D2B45]/5 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          onClick={closeMenu}
          className="shrink-0"
          aria-label="Ir al inicio"
        >
          <BrandLogo />
        </Link>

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