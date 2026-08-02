"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BedDouble,
  Building2,
  LayoutDashboard,
  LogIn,
  Menu,
  PlusCircle,
  Tags,
  X,
} from "lucide-react";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { FavoritesNavLink } from "@/components/favorites/FavoritesNavLink";
import {
  Button,
  buttonVariants,
} from "@/components/ui/button";
import { cn } from "@/lib/utils";

type HeaderClientProps = {
  isAuthenticated: boolean;
};

export function HeaderClient({
  isAuthenticated,
}: HeaderClientProps) {
  const [isMenuOpen, setIsMenuOpen] =
    useState(false);

  function closeMenu(): void {
    setIsMenuOpen(false);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-white/90 shadow-sm shadow-[#0D2B45]/5 backdrop-blur-xl supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:h-[4.5rem] sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          onClick={closeMenu}
          aria-label="Ir al inicio de Descubre"
        >
          <BrandLogo
            markClassName="size-11 transition-transform duration-200 group-hover:-translate-y-0.5"
            textClassName="hidden sm:flex"
          />
        </Link>

        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label="Navegación principal"
        >
          <Link
            href="/accommodations"
            className="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <BedDouble
              className="size-4"
              aria-hidden
            />

            Alojamientos
          </Link>

          <Link
            href="/businesses"
            className="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Building2
              className="size-4"
              aria-hidden
            />

            Negocios
          </Link>

          <Link
            href="/reta/promotions"
            className="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <Tags
              className="size-4"
              aria-hidden
            />

            Promociones
          </Link>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <FavoritesNavLink />

          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants(),
                "gap-2 shadow-sm shadow-primary/20",
              )}
            >
              <LayoutDashboard
                className="size-4"
                aria-hidden
              />

              Mi panel
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className={cn(
                  buttonVariants({
                    variant: "ghost",
                  }),
                  "gap-2",
                )}
              >
                <LogIn
                  className="size-4"
                  aria-hidden
                />

                Ingresar
              </Link>

              <Link
                href="/register"
                className={cn(
                  buttonVariants(),
                  "gap-2 shadow-sm shadow-primary/20",
                )}
              >
                <PlusCircle
                  className="size-4"
                  aria-hidden
                />

                Publicar
              </Link>
            </>
          )}
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="text-foreground md:hidden"
          aria-label={
            isMenuOpen
              ? "Cerrar menú"
              : "Abrir menú"
          }
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() =>
            setIsMenuOpen(
              (currentValue) => !currentValue,
            )
          }
        >
          {isMenuOpen ? (
            <X
              className="size-5"
              aria-hidden
            />
          ) : (
            <Menu
              className="size-5"
              aria-hidden
            />
          )}
        </Button>
      </div>

      {isMenuOpen && (
        <nav
          id="mobile-navigation"
          className="border-t border-border/80 bg-white/95 px-4 py-4 shadow-lg shadow-[#0D2B45]/5 backdrop-blur-xl md:hidden"
          aria-label="Navegación móvil"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            <Link
              href="/accommodations"
              onClick={closeMenu}
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
            >
              <BedDouble
                className="size-4 text-primary"
                aria-hidden
              />

              Alojamientos
            </Link>

            <Link
              href="/businesses"
              onClick={closeMenu}
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
            >
              <Building2
                className="size-4 text-primary"
                aria-hidden
              />

              Negocios
            </Link>

            <Link
              href="/reta/promotions"
              onClick={closeMenu}
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-foreground transition-colors hover:bg-secondary"
            >
              <Tags
                className="size-4 text-primary"
                aria-hidden
              />

              Promociones
            </Link>

            <div onClick={closeMenu}>
              <FavoritesNavLink
                className="w-full justify-start px-3 py-3"
                showLabel
              />
            </div>

            <div className="my-2 h-px bg-border" />

            {isAuthenticated ? (
              <Link
                href="/dashboard"
                onClick={closeMenu}
                className={cn(
                  buttonVariants(),
                  "w-full gap-2 shadow-sm shadow-primary/20",
                )}
              >
                <LayoutDashboard
                  className="size-4"
                  aria-hidden
                />

                Mi panel
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={closeMenu}
                  className={cn(
                    buttonVariants({
                      variant: "outline",
                    }),
                    "w-full gap-2",
                  )}
                >
                  <LogIn
                    className="size-4"
                    aria-hidden
                  />

                  Ingresar
                </Link>

                <Link
                  href="/register"
                  onClick={closeMenu}
                  className={cn(
                    buttonVariants(),
                    "w-full gap-2 shadow-sm shadow-primary/20",
                  )}
                >
                  <PlusCircle
                    className="size-4"
                    aria-hidden
                  />

                  Publicar establecimiento
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
