import { FeaturedAccommodationCard } from "@/components/home/FeaturedAccommodationCard";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SectionHeader } from "@/components/layout/SectionHeader";

import type { FeaturedAccommodation } from "@/types/featuredAccommodation";

type FeaturedAccommodationsProps = {
  localityName?: string;
  href?: string;
  accommodations: FeaturedAccommodation[];
};

export function FeaturedAccommodations({
  accommodations,
  localityName = "Balneario Reta",
  href = "/accommodations",
}: FeaturedAccommodationsProps) {
  if (accommodations.length === 0) {
    return null;
  }

  return (
    <Section>
      <Container>
        <SectionHeader
          eyebrow="Dónde hospedarte"
          title="Alojamientos destacados"
          description={`Encontrá el lugar ideal para descansar y disfrutar tu estadía en ${localityName}.`}
          actionLabel="Ver todos"
          actionHref={href}
        />

        <div
        className={[
            "mt-8 grid gap-x-6 gap-y-10",
            accommodations.length === 1
            ? "max-w-xl"
            : accommodations.length === 2
                ? "md:grid-cols-2"
                : "md:grid-cols-2 xl:grid-cols-3",
        ].join(" ")}
        >
          {accommodations.map(
            (accommodation) => (
              <FeaturedAccommodationCard
                key={accommodation.id}
                accommodation={accommodation}
              />
            ),
          )}
        </div>
      </Container>
    </Section>
  );
}
