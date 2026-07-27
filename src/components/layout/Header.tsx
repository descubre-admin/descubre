"use client";

import { useState } from "react";
import Link from "next/link";
import { Compass, Menu, X } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  function closeMenu() {
    setIsMenuOpen(false);
  }

  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2" onClick={closeMenu}>
          <span className="flex size-9 items-center justify-center rounded-full bg-sky-600 text-white">
            <Compass className="size-5" />
          </span>

          <span className="text-xl font-bold tracking-tight text-slate-950">
            Descubre
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Navegación principal">
          <Link
            href="/accommodations"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-950"
          >
            Alojamientos
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
            Ingresar
          </Link>
          <Link href="/register" className={buttonVariants()}>
            Publicar mi alojamiento
          </Link>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setIsMenuOpen((current) => !current)}
        >
          {isMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>
      </div>

      {isMenuOpen && (
        <nav
          id="mobile-navigation"
          className="border-t px-4 py-4 md:hidden"
          aria-label="Navegación móvil"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            <Link
              href="/accommodations"
              onClick={closeMenu}
              className="rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Alojamientos
            </Link>
            <Link
              href="/login"
              onClick={closeMenu}
              className={cn(buttonVariants({ variant: "outline" }), "mt-2 w-full")}
            >
              Ingresar
            </Link>
            <Link
              href="/register"
              onClick={closeMenu}
              className={cn(buttonVariants(), "w-full")}
            >
              Publicar mi alojamiento
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
