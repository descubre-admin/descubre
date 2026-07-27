import Link from "next/link";
import { Compass } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <Compass className="size-5 text-sky-600" />
          <span className="font-semibold text-slate-950">Descubre</span>
        </Link>

        <nav className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-600" aria-label="Navegación del pie">
          <Link href="/accommodations" className="hover:text-slate-950">
            Alojamientos
          </Link>
          <Link href="/login" className="hover:text-slate-950">
            Ingresar
          </Link>
          <Link href="/register" className="hover:text-slate-950">
            Publicar
          </Link>
        </nav>

        <p className="text-sm text-slate-500">
          © {new Date().getFullYear()} Descubre
        </p>
      </div>
    </footer>
  );
}
