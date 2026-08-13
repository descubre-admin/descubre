import type { Metadata } from "next";

import { PricingHero } from "@/components/pricing/PricingHero";
import { PricingPlansSection } from "@/components/pricing/PricingPlansSection";

export const metadata: Metadata = {
  title: "Planes para publicar",
  description:
    "Conocé los planes de Descubre para publicar alojamientos, negocios y servicios en Reta.",
};

export default function PricingPage() {
  return (
    <main className="min-h-screen overflow-x-clip bg-background">
      <PricingHero />
      <PricingPlansSection />
    </main>
  );
}