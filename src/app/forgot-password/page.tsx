import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Compass, Mail } from "lucide-react";

import { requestPasswordReset } from "@/actions/authActions";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";

export const metadata: Metadata = {
  title: "Recuperar contraseña",
  description: "Recuperá el acceso a tu cuenta de Descubre.",
};

type ForgotPasswordPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function ForgotPasswordPage({
  searchParams,
}: ForgotPasswordPageProps) {
  const { error } = await searchParams;

  return (
    <section className="bg-background px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto max-w-xl overflow-hidden rounded-[2rem] border border-border bg-white p-6 shadow-xl shadow-primary/10 sm:p-10">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" />
          Volver al inicio de sesión
        </Link>

        <div className="mt-10 flex items-center gap-2">
          <span className="flex size-10 items-center justify-center rounded-full bg-primary text-white">
            <Compass className="size-5" />
          </span>
          <span className="text-xl font-bold text-foreground">Descubre</span>
        </div>

        <p className="mt-10 text-sm font-semibold uppercase tracking-[0.18em] text-primary">
          Recuperar acceso
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
          Restablecer contraseña
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          Ingresá el correo de tu cuenta. Si está registrado, te enviaremos un enlace seguro para elegir una nueva contraseña.
        </p>

        {error ? (
          <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        ) : null}

        <form action={requestPasswordReset} className="mt-8 space-y-5">
          <div>
            <label htmlFor="email" className="text-sm font-medium text-foreground/80">
              Correo electrónico
            </label>
            <div className="relative mt-2">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70" aria-hidden />
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                placeholder="nombre@correo.com"
                required
                className="w-full rounded-xl border border-border bg-white py-3 pl-10 pr-4 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/15"
              />
            </div>
          </div>

          <AuthSubmitButton idleLabel="Enviar enlace" pendingLabel="Enviando..." />
        </form>
      </div>
    </section>
  );
}
