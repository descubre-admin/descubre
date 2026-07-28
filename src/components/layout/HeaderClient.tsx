"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Compass,
  LayoutDashboard,
  LogIn,
  Menu,
  PlusCircle,
  X,
} from "lucide-react";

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
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-2"
          onClick={closeMenu}
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-sky-600 text-white">
            <Compass
              className="size-5"
              aria-hidden="true"
            />
          </span>

          <span className="text-xl font-bold tracking-tight text-slate-950">
            Descubre
          </span>
        </Link>

        <nav
          className="hidden items-center gap-6 md:flex"
          aria-label="Navegación principal"
        >
          <Link
            href="/accommodations"
            className="rounded-md text-sm font-medium text-slate-600 transition-colors hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 focus-visible:ring-offset-4"
          >
            Alojamientos
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <FavoritesNavLink />

          {isAuthenticated ? (
            <Link
              href="/dashboard"
              className={cn(
                buttonVariants(),
                "gap-2 bg-slate-950 text-white shadow-sm hover:bg-slate-800",
              )}
            >
              <LayoutDashboard
                className="size-4"
                aria-hidden="true"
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
                  aria-hidden="true"
                />

                Ingresar
              </Link>

              <Link
                href="/register"
                className={cn(
                  buttonVariants(),
                  "gap-2",
                )}
              >
                <PlusCircle
                  className="size-4"
                  aria-hidden="true"
                />

                Publicar mi alojamiento
              </Link>
            </>
          )}
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="md:hidden"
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
              aria-hidden="true"
            />
          ) : (
            <Menu
              className="size-5"
              aria-hidden="true"
            />
          )}
        </Button>
      </div>

      {isMenuOpen && (
        <nav
          id="mobile-navigation"
          className="border-t border-slate-200 px-4 py-4 md:hidden"
          aria-label="Navegación móvil"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            <Link
              href="/accommodations"
              onClick={closeMenu}
              className="rounded-xl px-3 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              Alojamientos
            </Link>

            <div onClick={closeMenu}>
              <FavoritesNavLink
                className="w-full justify-start px-3 py-3"
                showLabel
              />
            </div>

            {isAuthenticated ? (
              <Link
                href="/dashboard"
                onClick={closeMenu}
                className={cn(
                  buttonVariants(),
                  "mt-2 w-full gap-2 bg-slate-950 text-white hover:bg-slate-800",
                )}
              >
                <LayoutDashboard
                  className="size-4"
                  aria-hidden="true"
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
                    "mt-2 w-full gap-2",
                  )}
                >
                  <LogIn
                    className="size-4"
                    aria-hidden="true"
                  />

                  Ingresar
                </Link>

                <Link
                  href="/register"
                  onClick={closeMenu}
                  className={cn(
                    buttonVariants(),
                    "w-full gap-2",
                  )}
                >
                  <PlusCircle
                    className="size-4"
                    aria-hidden="true"
                  />

                  Publicar mi alojamiento
                </Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}