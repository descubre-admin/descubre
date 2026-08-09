import Link from "next/link";
import {
  ArrowUpRight,
  BedDouble,
  Compass,
  ShoppingBag,
  Sparkles,
  Utensils,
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
    available: true,
  },
  {
    title: "Comercios",
    description: "Negocios y propuestas locales para comprar y resolver tu viaje.",
    href: "/businesses",
    icon: ShoppingBag,
    available: true,
  },
  {
    title: "Servicios",
    description: "Profesionales y servicios locales para cuando los necesites.",
    href: "/services",
    icon: Wrench,
    available: true,
  },
  {
    title: "Gastronomía",
    description: "Restaurantes, bares, cafeterías y sabores de Reta.",
    href: "/gastronomy",
    icon: Utensils,
    available: false,
  },
  {
    title: "Promociones",
    description: "Descuentos y oportunidades para aprovechar durante tu visita.",
    href: "/reta/promotions",
    icon: Sparkles,
    available: false,
  },
  {
    title: "Experiencias",
    description: "Actividades y lugares para vivir Reta de otra manera.",
    href: "/experiences",
    icon: Compass,
    available: false,
  },
] as const;

export function DiscoveryCategories() {
  return (
    <Section className="bg-white" spacing="large">
      <Container>
        <SectionHeader
          eyebrow="Explorá el destino"
          title="Todo Reta, en un solo lugar"
          description="Empezá por lo que ya podés descubrir y conocé las próximas categorías de la plataforma."
        />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {categories.map((category, index) => (
            <DiscoveryCategoryCard
              key={category.title}
              {...category}
              featured={index < 3}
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
  available: boolean;
  featured: boolean;
};

function DiscoveryCategoryCard({
  title,
  description,
  href,
  icon: Icon,
  available,
  featured,
}: DiscoveryCategoryCardProps) {
  const content = (
    <>
      <div className="flex items-start justify-between gap-4">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-primary transition duration-200 group-hover:bg-primary group-hover:text-primary-foreground">
          <Icon className="size-6" aria-hidden={true} />
        </span>

        {available ? (
          <span className="flex size-9 items-center justify-center rounded-full bg-background text-primary transition group-hover:bg-[#0D2B45] group-hover:text-white">
            <ArrowUpRight className="size-4" aria-hidden />
          </span>
        ) : (
          <span className="rounded-full bg-[#F2C14E]/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#7A5A00]">
            Próximamente
          </span>
        )}
      </div>

      <div className="mt-6">
        <h3 className="text-xl font-bold tracking-tight text-foreground">{title}</h3>
        <p className="mt-3 leading-7 text-muted-foreground">{description}</p>
      </div>
    </>
  );

  const sizeClass = featured ? "lg:col-span-3" : "lg:col-span-2";
  const className = `group flex min-h-56 flex-col rounded-3xl border border-border bg-background p-6 transition duration-200 ${sizeClass}`;

  if (!available) {
    return <article className={`${className} cursor-default opacity-80`}>{content}</article>;
  }

  return (
    <Link
      href={href}
      className={`${className} hover:-translate-y-1 hover:border-primary/30 hover:bg-white hover:shadow-xl hover:shadow-[#0D2B45]/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4`}
    >
      {content}
    </Link>
  );
}
