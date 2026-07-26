import { Hero } from "@/components/home/Hero";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SectionHeader } from "@/components/layout/SectionHeader";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#F7F3EA]">
      <Hero />

      <Section>
        <Container>
          <SectionHeader
            eyebrow="Dónde hospedarte"
            title="Alojamientos destacados"
            description="Elegí el lugar ideal para disfrutar tu próxima escapada."
            actionLabel="Ver todos"
            actionHref="/accommodations"
          />
        </Container>
      </Section>
    </main>
  );
}