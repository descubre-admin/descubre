"use client";

import Link from "next/link";
import {
  AlertTriangle,
  Home,
  RefreshCw,
} from "lucide-react";
import { useEffect } from "react";

type BusinessesErrorProps = {
  error: Error & {
    digest?: string;
  };
  reset: () => void;
};

export default function BusinessesError({
  error,
  reset,
}: BusinessesErrorProps) {
  useEffect(() => {
    console.error(
      "Could not load public businesses:",
      error,
    );
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-16">
      <section className="w-full max-w-xl rounded-3xl border border-border bg-white p-6 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
          <AlertTriangle
            className="size-8"
            aria-hidden
          />
        </div>

        <p className="mt-6 text-sm font-bold uppercase tracking-[0.16em] text-amber-700">
          Ocurrió un problema
        </p>

        <h1 className="mt-3 text-2xl font-black tracking-tight text-foreground sm:text-3xl">
          No pudimos cargar los negocios
        </h1>

        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted-foreground sm:text-base">
          Puede tratarse de un inconveniente temporal.
          Volvé a intentarlo o regresá al inicio.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={reset}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-sm font-bold text-white transition hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <RefreshCw
              className="size-4"
              aria-hidden
            />

            Volver a intentar
          </button>

          <Link
            href="/"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-border px-6 text-sm font-bold text-foreground/80 transition hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <Home
              className="size-4"
              aria-hidden
            />

            Ir al inicio
          </Link>
        </div>

        {error.digest ? (
          <p className="mt-6 text-xs text-muted-foreground/70">
            Código de referencia: {error.digest}
          </p>
        ) : null}
      </section>
    </main>
  );
}