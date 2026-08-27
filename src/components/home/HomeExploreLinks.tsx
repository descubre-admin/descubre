import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, Wrench } from "lucide-react";

const links = [
  {
    title: "Negocios",
    description: "Gastronomía, compras y propuestas locales.",
    href: "/businesses",
    icon: BriefcaseBusiness,
  },
  {
    title: "Servicios",
    description: "Profesionales y servicios disponibles en Reta.",
    href: "/services",
    icon: Wrench,
  },
] as const;

export function HomeExploreLinks() {
  return (
    <section className="border-t border-border/60 bg-background px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary sm:text-sm">
              También en Reta
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-foreground sm:text-3xl">
              Encontrá lo que necesitás
            </h2>
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:mt-7 sm:grid-cols-2 sm:gap-4">
          {links.map(({ title, description, href, icon: Icon }) => (
            <Link
              key={title}
              href={href}
              className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition hover:border-primary/30 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 sm:p-5"
            >
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary sm:size-12">
                <Icon className="size-5 sm:size-6" aria-hidden />
              </span>

              <span className="min-w-0 flex-1">
                <span className="block text-base font-bold text-foreground sm:text-lg">
                  {title}
                </span>
                <span className="mt-0.5 block text-sm leading-5 text-muted-foreground">
                  {description}
                </span>
              </span>

              <ArrowRight
                className="size-5 shrink-0 text-primary transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
