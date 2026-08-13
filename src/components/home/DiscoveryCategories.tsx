import Link from "next/link";
import {
  ArrowUpRight,
  BedDouble,
  ShoppingBag,
  Sparkles,
  Wrench,
} from "lucide-react";

import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SectionHeader } from "@/components/layout/SectionHeader";

const categories = [
  {
    title: "Alojamientos",
    description: "Casas, departamentos y cabañas para disfrutar tu estadía.",
    href: "/accommodations",
    icon: BedDouble,
  },
  {
    title: "Negocios",
    description: "Comercios y propuestas locales para comprar, comer y resolver tu viaje.",
    href: "/businesses",
    icon: ShoppingBag,
  },
  {
    title: "Servicios",
    description: "Profesionales y servicios locales para cuando los necesites.",
    href: "/services",
    icon: Wrench,
  },
  {
    title: "Promociones",
    description: "Descuentos y beneficios para aprovechar durante tu visita.",
    href: "/reta/promotions",
    icon: Sparkles,
  },
] as const;

export function DiscoveryCategories() {
  return (
    <Section className="bg-white" spacing="large">
      <Container>
        <SectionHeader
          eyebrow="Explorá el destino"
          title="Todo Reta, en un solo lugar"
          description="Elegí qué necesitás y encontrá opciones publicadas en Descubre Reta."
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
};

function DiscoveryCategoryCard({
  title,
  description,
  href,
  icon: Icon,
}: DiscoveryCategoryCardProps) {
  return (
    <Link
      href={href}
      className="group flex min-h-56 flex-col rounded-3xl border border-border bg-background p-6 transition duration-200 hover:-translate-y-1 hover:border-primary/30 hover:bg-white hover:shadow-xl hover:shadow-[#0D2B45]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
    >
      <div className="flex items-start justify-between gap-4">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary transition duration-200 group-hover:bg-primary group-hover:text-primary-foreground">
          <Icon className="size-6" aria-hidden={true} />
        </span>

        <span className="flex size-9 items-center justify-center rounded-full bg-background text-primary transition group-hover:bg-[#0D2B45] group-hover:text-white">
          <ArrowUpRight className="size-4" aria-hidden />
        </span>
      </div>

      <div className="mt-6">
        <h3 className="text-xl font-bold tracking-tight text-foreground">{title}</h3>
        <p className="mt-3 leading-7 text-muted-foreground">{description}</p>
      </div>
    </Link>
  );
}
