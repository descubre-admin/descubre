import Link from "next/link";
import { Compass, Menu } from "lucide-react";

import { Button } from "@/components/ui/button";

export function Header() {
  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-9 items-center justify-center rounded-full bg-sky-600 text-white">
            <Compass className="size-5" />
          </span>

          <span className="text-xl font-bold tracking-tight text-slate-950">
            Descubre
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          <Link
            href="/accommodations"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-950"
          >
            Alojamientos
          </Link>

          <Link
            href="/gastronomy"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-950"
          >
            Gastronomía
          </Link>

          <Link
            href="/businesses"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-950"
          >
            Comercios
          </Link>

          <Link
            href="/promotions"
            className="text-sm font-medium text-slate-600 transition-colors hover:text-slate-950"
          >
            Promociones
          </Link>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Button variant="ghost">Ingresar</Button>
          <Button>Publicar mi negocio</Button>
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Abrir menú"
        >
          <Menu className="size-5" />
        </Button>
      </div>
    </header>
  );
}