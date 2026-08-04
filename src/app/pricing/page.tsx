import { PricingHero } from "@/components/pricing/PricingHero";
import { PricingPlansSection } from "@/components/pricing/PricingPlansSection";

export default function PricingPage() {
  return (
    <main className="min-h-screen overflow-x-clip bg-background">
      <PricingHero />
      <PricingPlansSection />
    </main>
  );
}