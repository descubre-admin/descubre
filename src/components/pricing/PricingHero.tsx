import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Building2,
  Check,
  Coffee,
  Home,
  Store,
  Tag,
} from "lucide-react";

import {
  buttonVariants,
} from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PricingHero() {
  return (
    <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-primary/5 via-background to-background">
      <div
        className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
        aria-hidden="true"
      />

      <div
        className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-violet-500/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
            <Tag
              className="h-4 w-4"
              aria-hidden="true"
            />

            Creado para pequeños comercios y alojamientos
          </div>

          <h1 className="mt-6 max-w-2xl text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            Hacé crecer tu negocio con Descubre
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">
            Administrá tus espacios, publicá promociones y llegá a más
            clientes desde una sola cuenta.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/register?plan=free"
              className={cn(
                buttonVariants({
                  variant: "default",
                  size: "lg",
                }),
                "h-12 rounded-xl px-6 text-base font-semibold shadow-md transition-all duration-200 hover:scale-[1.02] hover:shadow-xl active:scale-[0.98]",
              )}
            >
              Comenzar gratis

              <ArrowRight
                className="ml-2 h-4 w-4"
                aria-hidden="true"
              />
            </Link>

            <Link
              href="#planes"
              className={cn(
                buttonVariants({
                  variant: "outline",
                  size: "lg",
                }),
                "h-12 rounded-xl px-6 text-base font-semibold shadow-sm transition-all duration-200 hover:scale-[1.02] hover:shadow-lg active:scale-[0.98]",
              )}
            >
              Ver planes
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3 text-sm text-muted-foreground">
            <TrustItem text="Sin permanencia" />
            <TrustItem text="Cambiá de plan cuando quieras" />
            <TrustItem text="Pensado para Reta" />
          </div>

          <div className="mt-10 grid max-w-xl grid-cols-1 gap-4 sm:grid-cols-3">
            <HeroBenefit
              icon={<Store className="h-5 w-5" />}
              title="Administrá"
              description="tus espacios"
            />

            <HeroBenefit
              icon={<Tag className="h-5 w-5" />}
              title="Publicá"
              description="promociones"
            />

            <HeroBenefit
              icon={<BarChart3 className="h-5 w-5" />}
              title="Llegá"
              description="a más clientes"
            />
          </div>
        </div>

        <div className="relative mx-auto hidden w-full max-w-lg lg:block">
          <div className="absolute -left-6 top-20 w-60 -rotate-6 rounded-3xl border bg-card p-5 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                <Coffee className="h-5 w-5" />
              </div>

              <div>
                <p className="font-semibold text-foreground">
                  Café del Centro
                </p>

                <p className="text-sm text-muted-foreground">
                  Gastronomía
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl bg-orange-50 p-3 text-sm font-semibold text-orange-700">
              2x1 en desayunos
            </div>
          </div>

          <div className="relative z-10 ml-auto w-80 rounded-[2rem] border border-primary/20 bg-card p-6 shadow-2xl shadow-primary/10">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Home className="h-6 w-6" />
              </div>

              <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-600">
                30% OFF
              </span>
            </div>

            <div className="mt-16">
              <p className="text-sm text-muted-foreground">
                Alojamiento destacado
              </p>

              <h2 className="mt-2 text-2xl font-bold text-foreground">
                Cabaña del Mar
              </h2>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Una promoción lista para llegar a nuevos visitantes.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-muted/70 p-4">
                <p className="text-2xl font-bold text-foreground">
                  248
                </p>

                <p className="text-xs text-muted-foreground">
                  visualizaciones
                </p>
              </div>

              <div className="rounded-2xl bg-muted/70 p-4">
                <p className="text-2xl font-bold text-foreground">
                  32
                </p>

                <p className="text-xs text-muted-foreground">
                  interesados
                </p>
              </div>
            </div>
          </div>

          <div className="absolute -bottom-8 right-4 z-20 w-60 rotate-6 rounded-3xl border bg-card p-5 shadow-xl">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                <Building2 className="h-5 w-5" />
              </div>

              <div>
                <p className="font-semibold text-foreground">
                  Espacios Descubre
                </p>

                <p className="text-sm text-muted-foreground">
                  Todo en una cuenta
                </p>
              </div>
            </div>

            <div className="mt-4 flex -space-x-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-card bg-blue-100 text-blue-600">
                <Home className="h-4 w-4" />
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-card bg-orange-100 text-orange-600">
                <Coffee className="h-4 w-4" />
              </div>

              <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-card bg-emerald-100 text-emerald-600">
                <Store className="h-4 w-4" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

type HeroBenefitProps = {
  icon: React.ReactNode;
  title: string;
  description: string;
};

function HeroBenefit({
  icon,
  title,
  description,
}: HeroBenefitProps) {
  return (
    <div className="rounded-2xl border bg-card/70 p-4 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg">
      <div className="text-primary">
        {icon}
      </div>

      <p className="mt-3 text-sm font-semibold text-foreground">
        {title}
      </p>

      <p className="mt-1 text-xs text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

type TrustItemProps = {
  text: string;
};

function TrustItem({
  text,
}: TrustItemProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10 text-primary">
        <Check
          className="h-3.5 w-3.5"
          aria-hidden="true"
        />
      </div>

      <span>{text}</span>
    </div>
  );
}