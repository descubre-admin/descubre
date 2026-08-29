import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  Compass,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
  CheckCircle2,
} from "lucide-react";

import { register } from "@/actions/authActions";
import { AuthSubmitButton } from "@/components/auth/AuthSubmitButton";
import {
  getCustomModuleLabel,
  getCustomModulePrice,
  getCustomPlanAnnual,
  getCustomPlanMonthly,
  isCustomBillingPeriod,
  parseCustomPlan,
  serializeCustomPlan,
} from "@/lib/customPlan";

export const metadata: Metadata = {
  title: "Crear cuenta",
  description:
    "Creá tu cuenta en Descubre para publicar y administrar establecimientos.",
};

type RegisterPageProps = {
  searchParams: Promise<{
    error?: string;
    config?: string;
    billing?: string;
  }>;
};

export default async function RegisterPage({
  searchParams,
}: RegisterPageProps) {
  const { error, config: configParam, billing: billingParam } = await searchParams;
  const selectedModules = parseCustomPlan(configParam);
  const billingPeriod = isCustomBillingPeriod(billingParam)
    ? billingParam
    : undefined;

  if (!selectedModules || !billingPeriod) {
    redirect("/pricing#planes");
  }

  const monthlyPrice = getCustomPlanMonthly(selectedModules);
  const annualPrice = getCustomPlanAnnual(selectedModules);
  const selectedPrice = billingPeriod === "annual" ? annualPrice : monthlyPrice;
  const serializedPlan = serializeCustomPlan(selectedModules);
  const formatPrice = (value: number) =>
    new Intl.NumberFormat("es-AR", {
      style: "currency",
      currency: "ARS",
      maximumFractionDigits: 0,
    }).format(value);

  return (
    <section className="bg-background px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] border border-border bg-card shadow-xl shadow-primary/10 lg:grid-cols-[1fr_1.1fr]">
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
              Sumate a Descubre
            </p>

            <h2 className="mt-5 max-w-sm text-4xl font-bold tracking-tight">
              Mostrá tu establecimiento a quienes visitan el destino.
            </h2>

            <p className="mt-5 max-w-md leading-7 text-white/70">
              Creá una cuenta para cargar y
              administrar la información de tus
              alojamientos, comercios o servicios.
            </p>
          </div>

          <div className="flex items-center gap-3 text-sm text-white/70">
            <ShieldCheck className="size-5 text-accent" />
            La publicación siempre queda bajo tu
            administración.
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
              Empezá a publicar
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Crear cuenta
            </h1>

            <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
              Registrate para administrar tus
              establecimientos en Descubre.
            </p>
          </div>

          <div className="mt-6 rounded-2xl border border-primary/20 bg-primary/5 p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="mt-0.5 size-5 shrink-0 text-primary"
                aria-hidden
              />

              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                  Plan seleccionado
                </p>

                <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-bold text-foreground">Plan a medida</p>

                  <p className="font-bold text-foreground">
                    {formatPrice(selectedPrice)}
                    <span className="ml-1 text-xs font-medium text-muted-foreground">
                      /{billingPeriod === "annual" ? "año" : "mes"}
                    </span>
                  </p>
                </div>

                <div className="mt-3 space-y-2">
                  {selectedModules.map((module) => (
                    <div
                      key={module.type}
                      className="flex items-center justify-between gap-3 text-sm"
                    >
                      <span className="text-muted-foreground">
                        {getCustomModuleLabel(module.type)}
                        {module.units > 1 ? ` · ${module.units} unidades` : ""}
                      </span>
                      <span className="font-semibold text-foreground">
                        {formatPrice(getCustomModulePrice(module))}
                      </span>
                    </div>
                  ))}
                </div>

                {billingPeriod === "annual" && (
                  <p className="mt-3 rounded-lg bg-primary/5 px-3 py-2 text-xs font-medium text-primary">
                    Pagás 8 meses y usás Descubre durante 12.
                  </p>
                )}

                <Link
                  href={`/pricing?${new URLSearchParams({
                    config: serializedPlan,
                    billing: billingPeriod,
                  }).toString()}#planes`}
                  className="mt-3 inline-flex text-xs font-semibold text-primary hover:underline"
                >
                  Modificar plan
                </Link>
              </div>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-6 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm leading-6 text-destructive"
            >
              {error}
            </div>
          )}

          <form
            action={register}
            className="mt-8 space-y-5"
          >
            <input
              type="hidden"
              name="config"
              value={serializedPlan}
            />

            <input
              type="hidden"
              name="billing"
              value={billingPeriod}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="firstName"
                  className="text-sm font-medium text-foreground/80"
                >
                  Nombre
                </label>

                <div className="relative mt-2">
                  <UserRound
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70"
                    aria-hidden
                  />

                  <input
                    id="firstName"
                    name="firstName"
                    type="text"
                    autoComplete="given-name"
                    placeholder="Tu nombre"
                    minLength={2}
                    required
                    className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/15"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="lastName"
                  className="text-sm font-medium text-foreground/80"
                >
                  Apellido
                </label>

                <div className="relative mt-2">
                  <UserRound
                    className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70"
                    aria-hidden
                  />

                  <input
                    id="lastName"
                    name="lastName"
                    type="text"
                    autoComplete="family-name"
                    placeholder="Tu apellido"
                    minLength={2}
                    required
                    className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/15"
                  />
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="email"
                className="text-sm font-medium text-foreground/80"
              >
                Correo electrónico
              </label>

              <div className="relative mt-2">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70"
                  aria-hidden
                />

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="nombre@correo.com"
                  required
                  className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/15"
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
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Mínimo 8 caracteres"
                  required
                  aria-describedby="password-help"
                  className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/15"
                />
              </div>

              <p
                id="password-help"
                className="mt-2 text-xs leading-5 text-muted-foreground"
              >
                La contraseña debe tener al menos
                8 caracteres.
              </p>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="text-sm font-medium text-foreground/80"
              >
                Confirmar contraseña
              </label>

              <div className="relative mt-2">
                <LockKeyhole
                  className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground/70"
                  aria-hidden
                />

                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  minLength={8}
                  autoComplete="new-password"
                  placeholder="Repetí tu contraseña"
                  required
                  className="w-full rounded-xl border border-border bg-background py-3 pl-10 pr-4 text-foreground outline-none transition placeholder:text-muted-foreground/70 focus:border-primary focus:ring-4 focus:ring-primary/15"
                />
              </div>
            </div>

            <label className="flex items-start gap-3 rounded-xl border border-border bg-secondary/30 p-4 text-sm leading-6 text-muted-foreground">
              <input
                name="legalAccepted"
                type="checkbox"
                value="yes"
                required
                className="mt-1 size-4 shrink-0 accent-primary"
              />
              <span>
                Acepto los{" "}
                <Link
                  href="/terminos"
                  target="_blank"
                  className="font-semibold text-primary hover:underline"
                >
                  Términos y Condiciones
                </Link>{" "}
                y declaro haber leído la{" "}
                <Link
                  href="/privacidad"
                  target="_blank"
                  className="font-semibold text-primary hover:underline"
                >
                  Política de Privacidad
                </Link>.
              </span>
            </label>

            <AuthSubmitButton
              idleLabel="Crear cuenta"
              pendingLabel="Creando cuenta..."
            />
          </form>

          <p className="mt-7 text-center text-sm text-muted-foreground">
            ¿Ya tenés una cuenta?{" "}
            <Link
              href="/login"
              className="font-semibold text-primary transition hover:text-primary hover:underline"
            >
              Iniciar sesión
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}