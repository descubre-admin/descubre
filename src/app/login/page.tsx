import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowLeft,
  Compass,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";

import { login } from "@/actions/authActions";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";

export const metadata: Metadata = {
  title: "Iniciar sesión",
  description:
    "Ingresá a Descubre para administrar tus publicaciones.",
};

type LoginPageProps = {
  searchParams: Promise<{
    error?: string;
    message?: string;
    next?: string;
  }>;
};

export default async function LoginPage({
  searchParams,
}: LoginPageProps) {
  const { error, message, next } =
    await searchParams;

  return (
    <section className="bg-background px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-border bg-white shadow-xl shadow-primary/10 lg:grid-cols-[1fr_1.1fr]">
        <div className="hidden bg-[#0D2B45] p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <Link
            href="/"
            className="inline-flex w-fit items-center gap-2"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-primary">
              <Compass className="size-5" />
            </span>

            <span className="text-xl font-bold">
              Descubre
            </span>
          </Link>

          <div className="py-16">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">
              Panel de propietarios
            </p>

            <h2 className="mt-5 max-w-sm text-4xl font-bold tracking-tight">
              Administrá tus publicaciones desde un solo lugar.
            </h2>

            <p className="mt-5 max-w-md leading-7 text-white/70">
              Actualizá la información de tus
              establecimientos, imágenes y
              servicios para que los visitantes
              encuentren siempre datos claros.
            </p>
          </div>

          <div className="flex items-center gap-3 text-sm text-white/70">
            <ShieldCheck className="size-5 text-accent" />
            Tus datos se gestionan de forma segura.
          </div>
        </div>

        <div className="p-6 sm:p-10 lg:p-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Volver al inicio
          </Link>

          <div className="mt-10 lg:hidden">
            <div className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-full bg-primary text-white">
                <Compass className="size-5" />
              </span>

              <span className="text-xl font-bold text-foreground">
                Descubre
              </span>
            </div>
          </div>

          <div className="mt-8 lg:mt-12">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Bienvenido
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Iniciar sesión
            </h1>

            <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
              Ingresá para administrar tus
              publicaciones en Descubre.
            </p>
          </div>

          {message && (
            <div
              role="status"
              aria-live="polite"
              className="mt-6 rounded-xl border border-primary/25 bg-secondary p-4 text-sm leading-6 text-primary"
            >
              {message}
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-800"
            >
              {error}
            </div>
          )}

          <form
            action={login}
            className="mt-8 space-y-5"
          >
            <input
              type="hidden"
              name="next"
              value={next ?? "/dashboard"}
            />
            <div>
              <label
                htmlFor="email"
                className="text-sm font-medium text-foreground/80"
              >
                Usuario o correo electrónico
              </label>

              <div className="relative mt-2">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70"
                  aria-hidden
                />

                <input
                  id="email"
                  name="email"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  placeholder="Tu usuario o correo"
                  required
                  className="w-full rounded-xl border border-border bg-white py-3 pl-10 pr-4 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="text-sm font-medium text-foreground/80"
              >
                Contraseña
              </label>

              <div className="relative mt-2">
                <LockKeyhole
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70"
                  aria-hidden
                />

                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Ingresá tu contraseña"
                  required
                  className="w-full rounded-xl border border-border bg-white py-3 pl-10 pr-4 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/15"
                />
              </div>

              <div className="mt-2 text-right">
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-primary transition hover:underline"
                >
                  ¿Olvidaste tu contraseña?
                </Link>
                <p className="mt-1 text-xs text-muted-foreground">Si entrás con usuario, pedile a Descubre que la restablezca.</p>
              </div>
            </div>

            <AuthSubmitButton
              idleLabel="Iniciar sesión"
              pendingLabel="Ingresando..."
            />
          </form>

          <p className="mt-7 text-center text-sm text-muted-foreground">
            ¿Todavía no tenés cuenta?{" "}
            <Link
              href="/pricing#planes"
              className="font-semibold text-primary transition hover:text-primary hover:underline"
            >
              Crear una cuenta
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
