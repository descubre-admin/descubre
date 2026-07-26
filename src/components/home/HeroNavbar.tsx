import Link from "next/link";
import { Compass } from "lucide-react";
import { Container } from "@/components/layout/Container";

export function HeroNavbar() {
  return (
    <header className="relative z-20">
      <Container className="flex items-center justify-between py-5 sm:py-6">
        <Link
          href="/"
          className="inline-flex items-center gap-3 text-white"
          aria-label="Ir al inicio de Descubre"
        >
          <span className="flex size-10 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md">
            <Compass className="size-5" />
          </span>

          <span className="text-xl font-bold tracking-tight sm:text-2xl">
            Descubre
          </span>
        </Link>

        <nav aria-label="Navegación principal">
          <Link
            href="/dashboard"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/30 bg-white/10 px-5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white hover:text-slate-950"
          >
            Publicar
          </Link>
        </nav>
      </Container>
    </header>
  );
}