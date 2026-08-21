import { PublicBusinessCard } from "@/components/businesses/PublicBusinessCard";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SectionHeader } from "@/components/layout/SectionHeader";
import type { PublicEstablishment } from "@/repositories/publicEstablishmentRepository";

type FeaturedServicesProps = {
  services: PublicEstablishment[];
};

export function FeaturedServices({
  services,
}: FeaturedServicesProps) {
  if (services.length === 0) {
    return null;
  }

  return (
    <Section>
      <Container>
        <SectionHeader
          eyebrow="Encontrá lo que necesitás"
          title="Servicios en Reta"
          description="Conocé profesionales y servicios locales disponibles en Balneario Reta."
          actionLabel="Ver todos"
          actionHref="/services"
        />

        <div
          className={[
            "mt-8 grid gap-x-6 gap-y-10",
            services.length === 1
              ? "max-w-xl"
              : services.length === 2
                ? "md:grid-cols-2"
                : "md:grid-cols-2 xl:grid-cols-3",
          ].join(" ")}
        >
          {services.map((service) => (
            <PublicBusinessCard
              key={service.id}
              business={service}
              featured
            />
          ))}
        </div>
      </Container>
    </Section>
  );
}
