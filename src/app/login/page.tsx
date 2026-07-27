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
  }>;
};

export default async function LoginPage({
  searchParams,
}: LoginPageProps) {
  const { error, message } =
    await searchParams;

  return (
    <section className="bg-slate-50 px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-xl shadow-slate-200/60 lg:grid-cols-[1fr_1.1fr]">
        <div className="hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <Link
            href="/"
            className="inline-flex w-fit items-center gap-2"
          >
            <span className="flex size-10 items-center justify-center rounded-full bg-sky-600">
              <Compass className="size-5" />
            </span>

            <span className="text-xl font-bold">
              Descubre
            </span>
          </Link>

          <div className="py-16">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-sky-300">
              Panel de propietarios
            </p>

            <h2 className="mt-5 max-w-sm text-4xl font-bold tracking-tight">
              Administrá tus publicaciones desde un solo lugar.
            </h2>

            <p className="mt-5 max-w-md leading-7 text-slate-300">
              Actualizá la información de tus
              establecimientos, imágenes y
              servicios para que los visitantes
              encuentren siempre datos claros.
            </p>
          </div>

          <div className="flex items-center gap-3 text-sm text-slate-300">
            <ShieldCheck className="size-5 text-sky-400" />
            Tus datos se gestionan de forma segura.
          </div>
        </div>

        <div className="p-6 sm:p-10 lg:p-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-slate-950"
          >
            <ArrowLeft className="size-4" />
            Volver al inicio
          </Link>

          <div className="mt-10 lg:hidden">
            <div className="flex items-center gap-2">
              <span className="flex size-9 items-center justify-center rounded-full bg-sky-600 text-white">
                <Compass className="size-5" />
              </span>

              <span className="text-xl font-bold text-slate-950">
                Descubre
              </span>
            </div>
          </div>

          <div className="mt-8 lg:mt-12">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sky-700">
              Bienvenido
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
              Iniciar sesión
            </h1>

            <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base">
              Ingresá para administrar tus
              publicaciones en Descubre.
            </p>
          </div>

          {message && (
            <div
              role="status"
              aria-live="polite"
              className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-800"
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
            <div>
              <label
                htmlFor="email"
                className="text-sm font-medium text-slate-700"
              >
                Correo electrónico
              </label>

              <div className="relative mt-2">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="nombre@correo.com"
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-sky-600 focus:ring-4 focus:ring-sky-100"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="password"
                className="text-sm font-medium text-slate-700"
              >
                Contraseña
              </label>

              <div className="relative mt-2">
                <LockKeyhole
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />

                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="Ingresá tu contraseña"
                  required
                  className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-sky-600 focus:ring-4 focus:ring-sky-100"
                />
              </div>
            </div>

            <AuthSubmitButton
              idleLabel="Iniciar sesión"
              pendingLabel="Ingresando..."
            />
          </form>

          <p className="mt-7 text-center text-sm text-slate-600">
            ¿Todavía no tenés cuenta?{" "}
            <Link
              href="/register"
              className="font-semibold text-sky-700 transition hover:text-sky-800 hover:underline"
            >
              Crear una cuenta
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}