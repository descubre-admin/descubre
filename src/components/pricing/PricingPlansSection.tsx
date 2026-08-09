"use client";

import { useState } from "react";

import { pricingPlans, type BillingPeriod } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { PricingPlanCard } from "./PricingPlanCard";

export function PricingPlansSection() {
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>("monthly");

  return (
    <section id="planes" className="mx-auto w-full max-w-7xl px-4 pb-20 pt-20 sm:px-6 lg:px-8 lg:pt-24" aria-label="Planes de Descubre">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">Planes simples</p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">Elegí cómo querés estar en Descubre</h2>
        <p className="mt-4 text-muted-foreground">Pagá mes a mes o elegí el plan anual y obtené el equivalente a 2 meses de ahorro.</p>

        <div className="mx-auto mt-7 inline-flex rounded-2xl border border-border bg-muted/50 p-1.5 shadow-sm">
          <button
            type="button"
            onClick={() => setBillingPeriod("monthly")}
            className={cn("rounded-xl px-5 py-2.5 text-sm font-semibold transition-all", billingPeriod === "monthly" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}
          >
            Mensual
          </button>
          <button
            type="button"
            onClick={() => setBillingPeriod("annual")}
            className={cn("rounded-xl px-5 py-2.5 text-sm font-semibold transition-all", billingPeriod === "annual" ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}
          >
            Anual · 2 meses menos
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-4 xl:gap-6">
        {pricingPlans.map((plan) => {
          const Icon = plan.icon;
          return (
            <PricingPlanCard
              key={plan.id}
              {...plan}
              planId={plan.id}
              billingPeriod={billingPeriod}
              icon={<Icon className="h-6 w-6" aria-hidden="true" />}
            />
          );
        })}
      </div>
    </section>
  );
}
