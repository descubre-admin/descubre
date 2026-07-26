import Link from "next/link";
import {
  BedDouble,
  Compass,
  ShoppingBag,
  Sparkles,
  Utensils,
} from "lucide-react";

import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SectionHeader } from "@/components/layout/SectionHeader";

const categories = [
  {
    title: "Alojamientos",
    description:
      "Casas, departamentos y cabañas para disfrutar tu estadía.",
    href: "/accommodations",
    icon: BedDouble,
    available: true,
  },
  {
    title: "Gastronomía",
    description:
      "Restaurantes, bares, cafeterías y sabores de Reta.",
    href: "/gastronomy",
    icon: Utensils,
    available: false,
  },
  {
    title: "Comercios",
    description:
      "Todo lo que necesitás durante tus vacaciones.",
    href: "/businesses",
    icon: ShoppingBag,
    available: false,
  },
  {
    title: "Promociones",
    description:
      "Descuentos y oportunidades para aprovechar hoy.",
    href: "/promotions",
    icon: Sparkles,
    available: false,
  },
  {
    title: "Experiencias",
    description:
      "Actividades y lugares para vivir Reta de otra manera.",
    href: "/experiences",
    icon: Compass,
    available: false,
  },
] as const;

export function DiscoveryCategories() {
  return (
    <Section className="bg-white">
      <Container>
        <SectionHeader
          eyebrow="Explorá Reta"
          title="¿Qué querés descubrir?"
          description="Encontrá en un solo lugar todo lo que necesitás para disfrutar tu visita."
        />

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => (
            <DiscoveryCategoryCard
              key={category.title}
              {...category}
            />
          ))}
        </div>
      </Container>
    </Section>
  );
}

type DiscoveryCategoryCardProps = {
  title: string;
  description: string;
  href: string;
  icon: React.ComponentType<{
    className?: string;
    "aria-hidden"?: boolean;
  }>;
  available: boolean;
};

function DiscoveryCategoryCard({
  title,
  description,
  href,
  icon: Icon,
  available,
}: DiscoveryCategoryCardProps) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-4">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800 transition group-hover:bg-emerald-700 group-hover:text-white">
          <Icon
            className="size-6"
            aria-hidden={true}
          />
        </span>

        {!available && (
          <span className="rounded-full bg-[#F7F3EA] px-3 py-1 text-xs font-semibold text-slate-600">
            Próximamente
          </span>
        )}
      </div>

      <div className="mt-8">
        <h3 className="text-xl font-bold tracking-tight text-slate-950">
          {title}
        </h3>

        <p className="mt-3 leading-7 text-slate-600">
          {description}
        </p>
      </div>

      {available && (
        <p className="mt-6 text-sm font-semibold text-emerald-700">
          Explorar categoría →
        </p>
      )}
    </>
  );

  const className =
    "group flex min-h-64 flex-col rounded-3xl border border-slate-200 bg-slate-50 p-6 transition";

  if (!available) {
    return (
      <article
        className={`${className} cursor-default opacity-80`}
      >
        {content}
      </article>
    );
  }

  return (
    <Link
      href={href}
      className={`${className} hover:-translate-y-1 hover:border-emerald-200 hover:bg-white hover:shadow-xl hover:shadow-slate-950/5`}
    >
      {content}
    </Link>
  );
}