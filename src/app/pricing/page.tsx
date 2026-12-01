import type { Metadata } from "next";

import { PricingPlansSection } from "@/components/pricing/PricingPlansSection";

export const metadata: Metadata = {
  title: "Armá tu plan",
  description:
    "Armá un plan Descubre a medida para alojamientos, complejos, negocios y servicios.",
};

type PricingPageProps = {
  searchParams: Promise<{
    config?: string;
    source?: string;
    legacyChoice?: string;
  }>;
};

export default async function PricingPage({ searchParams }: PricingPageProps) {
  const { config, source, legacyChoice } = await searchParams;

  return (
    <main className="min-h-screen overflow-x-clip bg-background">
      <PricingPlansSection
        initialConfig={config}
        source={source}
        legacyChoice={legacyChoice === "1"}
      />
    </main>
  );
}
