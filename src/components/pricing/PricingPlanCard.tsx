import Link from "next/link";
import type { ReactNode } from "react";
import { Check } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { BillingPeriod, PricingPlanColor } from "@/lib/pricing";

type PricingPlanCardProps = {
  planId: string;
  title: string;
  description: string;
  monthlyPrice: string;
  annualPrice: string;
  annualSavings: string;
  spaces: string;
  icon: ReactNode;
  color: PricingPlanColor;
  features: string[];
  billingPeriod: BillingPeriod;
  highlighted?: boolean;
};

const planStyles: Record<PricingPlanColor, { card: string; icon: string; check: string; button: string }> = {
  gray: {
    card: "border-slate-200 bg-gradient-to-b from-white to-slate-50/70 dark:border-border dark:from-card dark:to-muted/35",
    icon: "bg-slate-100 text-slate-700 dark:bg-muted dark:text-foreground",
    check: "text-slate-700 dark:text-foreground",
    button: "border-slate-300 bg-white text-slate-900 hover:bg-slate-100 dark:border-border dark:bg-muted dark:text-foreground dark:hover:bg-muted/80",
  },
  blue: {
    card: "border-primary/70 bg-gradient-to-b from-primary/10 via-background to-background shadow-xl shadow-primary/10 ring-1 ring-primary/20",
    icon: "bg-primary/15 text-primary",
    check: "text-primary",
    button: "bg-primary text-primary-foreground hover:bg-primary/90",
  },
  purple: {
    card: "border-violet-300 bg-gradient-to-b from-violet-50 via-background to-background dark:border-violet-400/30 dark:from-violet-950/35 dark:via-card dark:to-card",
    icon: "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300",
    check: "text-violet-600 dark:text-violet-300",
    button: "border-violet-300 bg-violet-600 text-white hover:bg-violet-700 dark:border-violet-400/40 dark:bg-violet-500 dark:text-slate-950 dark:hover:bg-violet-400",
  },
  green: {
    card: "border-emerald-300 bg-gradient-to-b from-emerald-50 via-background to-background dark:border-emerald-400/30 dark:from-emerald-950/30 dark:via-card dark:to-card",
    icon: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
    check: "text-emerald-600 dark:text-emerald-300",
    button: "border-emerald-300 bg-emerald-600 text-white hover:bg-emerald-700 dark:border-emerald-400/40 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400",
  },
};

export function PricingPlanCard({
  planId, title, description, monthlyPrice, annualPrice, annualSavings,
  spaces, icon, color, features, billingPeriod, highlighted = false,
}: PricingPlanCardProps) {
  const styles = planStyles[color];
  const isAnnual = billingPeriod === "annual";
  const price = isAnnual ? annualPrice : monthlyPrice;

  return (
    <article className={cn(
      "relative flex min-w-0 w-full flex-col rounded-[1.75rem] border p-5 transition-all duration-300 sm:p-7 lg:rounded-[2rem] lg:p-7 lg:hover:-translate-y-2 lg:hover:shadow-2xl",
      styles.card,
      highlighted && "mt-3 lg:mt-0 xl:scale-[1.02]",
    )}>
      {highlighted && (
        <div className="absolute -top-4 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-primary-foreground shadow-lg">
          Más conveniente
        </div>
      )}

      <div className="flex min-w-0 items-center gap-4">
        <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl", styles.icon)}>{icon}</div>
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">Plan</p>
          <h2 className="text-xl font-bold leading-tight text-foreground">{title}</h2>
        </div>
      </div>

      <div className="mt-7">
        <div className="flex flex-wrap items-end gap-x-2 gap-y-1">
          <span className="text-4xl font-black tracking-tight text-foreground xl:text-5xl">{price}</span>
          <span className="mb-1 text-sm text-muted-foreground">/{isAnnual ? "año" : "mes"}</span>
        </div>
        {isAnnual && annualSavings && (
          <p className="mt-2 inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
            Ahorrás {annualSavings} al año
          </p>
        )}
        <p className="mt-4 text-sm leading-6 text-muted-foreground">{description}</p>
      </div>

      <div className="mt-6 rounded-2xl border border-border/70 bg-muted/40 px-4 py-4 text-center">
        <p className="text-lg font-bold text-foreground">{spaces}</p>
        <p className="mt-1 text-xs text-muted-foreground">incluido en el plan</p>
      </div>

      <ul className="mt-7 flex-1 space-y-4 border-t border-border/60 pt-7">
        {features.map((feature) => (
          <li key={feature} className="flex items-start gap-3">
            <div className={cn("mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-background shadow-sm", styles.check)}>
              <Check className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-sm leading-6 text-foreground/90">{feature}</span>
          </li>
        ))}
      </ul>

      <Link
        href={`/register?plan=${planId}&billing=${billingPeriod}`}
        className={cn(
          buttonVariants({ variant: highlighted ? "default" : "outline", size: "lg" }),
          "mt-8 h-12 w-full rounded-xl text-sm font-semibold shadow-md transition-all duration-200 active:scale-[0.98] lg:hover:scale-[1.02] lg:hover:shadow-xl",
          styles.button,
        )}
      >
        Elegir {title}
      </Link>
      <p className="mt-4 text-center text-xs text-muted-foreground">{isAnnual ? "Facturación anual" : "Facturación mensual"}</p>
    </article>
  );
}
