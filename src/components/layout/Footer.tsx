import Link from "next/link";
import {
  BriefcaseBusiness,
  Compass,
  Heart,
  Home,
  LogIn,
  PlusCircle,
} from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr]">
          <div className="max-w-md">
            <Link
              href="/"
              className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-4 focus-visible:ring-offset-slate-950"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-sky-500 text-white">
                <Compass
                  className="size-5"
                  aria-hidden="true"
                />
              </span>

              <span className="text-xl font-bold tracking-tight">
                Descubre
              </span>
            </Link>

            <p className="mt-4 text-sm leading-6 text-slate-300">
              Encontrá alojamientos y negocios locales para
              disfrutar tu destino de una manera más simple.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
              Explorar
            </h2>

            <nav
              className="mt-4 flex flex-col items-start gap-3"
              aria-label="Navegación del pie"
            >
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <Home
                  className="size-4"
                  aria-hidden="true"
                />
                Inicio
              </Link>

              <Link
                href="/accommodations"
                className="inline-flex items-center gap-2 text-sm text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <Compass
                  className="size-4"
                  aria-hidden="true"
                />
                Alojamientos
              </Link>

              <Link
                href="/businesses"
                className="inline-flex items-center gap-2 text-sm text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <BriefcaseBusiness
                  className="size-4"
                  aria-hidden="true"
                />
                Negocios
              </Link>

              <Link
                href="/favorites"
                className="inline-flex items-center gap-2 text-sm text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <Heart
                  className="size-4"
                  aria-hidden="true"
                />
                Favoritos
              </Link>
            </nav>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
              Propietarios
            </h2>

            <div className="mt-4 flex flex-col items-start gap-3">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 text-sm text-slate-300 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <LogIn
                  className="size-4"
                  aria-hidden="true"
                />
                Ingresar
              </Link>

              <Link
                href="/register"
                className="inline-flex items-center gap-2 text-sm font-medium text-sky-400 transition-colors hover:text-sky-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <PlusCircle
                  className="size-4"
                  aria-hidden="true"
                />
                Publicar establecimiento
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-slate-800 pt-6">
          <p className="text-sm text-slate-400">
            © {new Date().getFullYear()} Descubre. Todos los
            derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}