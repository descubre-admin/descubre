import { PublicBusinessCard } from "@/components/businesses/PublicBusinessCard";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SectionHeader } from "@/components/layout/SectionHeader";
import type { PublicEstablishment } from "@/repositories/publicEstablishmentRepository";

type FeaturedBusinessesProps = {
  businesses: PublicEstablishment[];
};

export function FeaturedBusinesses({
  businesses,
}: FeaturedBusinessesProps) {
  if (businesses.length === 0) {
    return null;
  }

  return (
    <Section>
      <Container>
        <SectionHeader
          eyebrow="Descubrí Reta"
          title="Negocios destacados"
          description="Conocé comercios, gastronomía y propuestas locales de Balneario Reta."
          actionLabel="Ver todos"
          actionHref="/businesses"
        />

        <div
          className={[
            "mt-8 grid gap-x-6 gap-y-10",
            businesses.length === 1
              ? "max-w-xl"
              : businesses.length === 2
                ? "md:grid-cols-2"
                : "md:grid-cols-2 xl:grid-cols-3",
          ].join(" ")}
        >
          {businesses.map((business) => (
            <PublicBusinessCard
              key={business.id}
              business={business}
              featured
            />
          ))}
        </div>
      </Container>
    </Section>
  );
}
