import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Compass, LockKeyhole } from "lucide-react";

import { updatePassword } from "@/actions/authActions";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Nueva contraseña",
  description: "Elegí una nueva contraseña para tu cuenta de Descubre.",
};

type UpdatePasswordPageProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function UpdatePasswordPage({
  searchParams,
}: UpdatePasswordPageProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?error=El enlace de recuperación venció o ya fue utilizado.");
  }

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
          Seguridad
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
          Elegí una nueva contraseña
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
          Usá al menos 8 caracteres y repetí la contraseña para confirmar que esté escrita correctamente.
        </p>

        {error ? (
          <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            {error}
          </div>
        ) : null}

        <form action={updatePassword} className="mt-8 space-y-5">
          <PasswordField id="password" label="Nueva contraseña" />
          <PasswordField id="confirmPassword" label="Confirmar contraseña" />
          <AuthSubmitButton idleLabel="Guardar contraseña" pendingLabel="Guardando..." />
        </form>
      </div>
    </section>
  );
}

function PasswordField({ id, label }: { id: string; label: string }) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-foreground/80">
        {label}
      </label>
      <div className="relative mt-2">
        <LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70" aria-hidden />
        <input
          id={id}
          name={id}
          type="password"
          minLength={8}
          autoComplete="new-password"
          required
          className="w-full rounded-xl border border-border bg-white py-3 pl-10 pr-4 text-foreground outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15"
        />
      </div>
    </div>
  );
}
