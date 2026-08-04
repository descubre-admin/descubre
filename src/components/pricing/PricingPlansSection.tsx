import { pricingPlans } from "@/lib/pricing";

import { PricingPlanCard } from "./PricingPlanCard";

export function PricingPlansSection() {
  return (
    <section
      id="planes"
      className="group/plans mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 px-4 pb-20 pt-20 sm:px-6 lg:grid-cols-3 lg:gap-8 lg:px-8 lg:pt-24 xl:gap-10"
      aria-label="Planes de Descubre"
    >
      {pricingPlans.map((plan) => {
        const Icon = plan.icon;

        return (
          <PricingPlanCard
            key={plan.id}
            planId={plan.id}
            title={plan.title}
            description={plan.description}
            price={plan.price}
            spaces={plan.spaces}
            spacesIncluded={plan.spacesIncluded}
            icon={
              <Icon
                className="h-7 w-7"
                aria-hidden="true"
              />
            }
            color={plan.color}
            features={plan.features}
            highlighted={plan.highlighted}
          />
        );
      })}
    </section>
  );
}