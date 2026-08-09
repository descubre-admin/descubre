import Link from "next/link";
import {
  BedDouble,
  Compass,
  ShoppingBag,
  Sparkles,
  Wrench,
  Utensils,
} from "lucide-react";

const activeCategories = [
  {
    label: "Alojamientos",
    description: "Casas, departamentos y cabañas",
    href: "/accommodations",
    icon: BedDouble,
  },
  {
    label: "Negocios",
    description: "Comercios y propuestas locales",
    href: "/businesses",
    icon: ShoppingBag,
  },
  {
    label: "Servicios",
    description: "Profesionales y soluciones locales",
    href: "/services",
    icon: Wrench,
  },
];

const upcomingCategories = [
  {
    label: "Gastronomía",
    icon: Utensils,
  },
  {
    label: "Promociones",
    icon: Sparkles,
  },
  {
    label: "Experiencias",
    icon: Compass,
  },
];

export function HeroCategories() {
  return (
    <div className="mt-8">
      <div className="grid gap-4 md:grid-cols-3">
        {activeCategories.map((category) => {
          const Icon = category.icon;

          return (
            <Link
              key={category.href}
              href={category.href}
              className="group rounded-3xl border border-white/20 bg-white/10 p-5 text-white backdrop-blur-md transition-all duration-200 hover:-translate-y-1 hover:border-white/40 hover:bg-white/15"
            >
              <div className="flex items-center gap-4">
                <div className="flex size-14 items-center justify-center rounded-2xl bg-primary text-white shadow-lg shadow-black/20">
                  <Icon className="size-7" />
                </div>

                <div>
                  <h3 className="text-lg font-bold">
                    {category.label}
                  </h3>

                  <p className="mt-1 text-sm text-white/75">
                    {category.description}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <span className="text-sm font-medium text-white/70">
          Próximamente:
        </span>

        {upcomingCategories.map((category) => {
          const Icon = category.icon;

          return (
            <span
              key={category.label}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm text-white/75"
            >
              <Icon className="size-4" />
              {category.label}
            </span>
          );
        })}
      </div>
    </div>
  );
}