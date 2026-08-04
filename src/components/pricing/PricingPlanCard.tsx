import Link from "next/link";
import type { ReactNode } from "react";
import { Check } from "lucide-react";

import {
  buttonVariants,
} from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { PricingSpacesPreview } from "./PricingSpacesPreview";

type PricingPlanColor =
  | "gray"
  | "blue"
  | "purple";

type PricingPlanCardProps = {
  planId: string;
  title: string;
  description: string;
  price: string;
  spaces: string;
  spacesIncluded: number;
  icon: ReactNode;
  color: PricingPlanColor;
  features: string[];
  highlighted?: boolean;
};

const planStyles: Record<
  PricingPlanColor,
  {
    card: string;
    icon: string;
    check: string;
    button: string;
  }
> = {
  gray: {
    card:
      "border-slate-200 bg-gradient-to-b from-white to-slate-50/70",
    icon: "bg-slate-100 text-slate-700",
    check: "text-slate-700",
    button:
      "border-slate-300 bg-white text-slate-900 hover:bg-slate-100",
  },

  blue: {
    card:
      "border-primary/70 bg-gradient-to-b from-primary/10 via-background to-background shadow-xl shadow-primary/10 ring-1 ring-primary/20",
    icon: "bg-primary/15 text-primary",
    check: "text-primary",
    button:
      "bg-primary text-primary-foreground hover:bg-primary/90",
  },

  purple: {
    card:
      "border-violet-300 bg-gradient-to-b from-violet-50 via-background to-background",
    icon: "bg-violet-100 text-violet-700",
    check: "text-violet-600",
    button:
      "border-violet-300 bg-violet-600 text-white hover:bg-violet-700",
  },
};

export function PricingPlanCard({
  planId,
  title,
  description,
  price,
  spaces,
  spacesIncluded,
  icon,
  color,
  features,
  highlighted = false,
}: PricingPlanCardProps) {
  const styles = planStyles[color];

  return (
    <article
      className={cn(
        "relative flex min-w-0 w-full flex-col rounded-[1.75rem] border p-5 transition-all duration-300 before:pointer-events-none before:absolute before:inset-0 before:rounded-[1.75rem] before:ring-1 before:ring-inset before:ring-white/40 sm:p-7 lg:rounded-[2rem] lg:p-8 lg:before:rounded-[2rem] lg:hover:-translate-y-2 lg:hover:shadow-2xl",
        styles.card,
        highlighted &&
          "mt-3 lg:mt-0 xl:scale-[1.03]",
      )}
    >
      {highlighted && (
        <div className="absolute -top-4 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-primary-foreground shadow-lg sm:px-5 sm:text-xs">
          Más elegido
        </div>
      )}

      <div className="relative z-[1] flex min-w-0 items-center gap-4">
        <div
          className={cn(
            "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl sm:h-14 sm:w-14",
            styles.icon,
          )}
        >
          {icon}
        </div>

        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
            Plan
          </p>

          <h2 className="truncate text-2xl font-bold text-foreground">
            {title}
          </h2>
        </div>
      </div>

      <div className="relative z-[1] mt-7 min-w-0 sm:mt-8">
        <div className="flex min-w-0 flex-wrap items-end gap-x-2 gap-y-1">
          <span className="break-all text-4xl font-black tracking-tight text-foreground min-[380px]:text-5xl sm:text-6xl lg:text-5xl xl:text-6xl">
            {price}
          </span>

          {price !== "$0" && (
            <span className="mb-1 text-sm text-muted-foreground sm:mb-2">
              / mes
            </span>
          )}
        </div>

        <p className="mt-4 min-h-0 text-sm leading-6 text-muted-foreground sm:min-h-12 sm:text-base sm:leading-7">
          {description}
        </p>
      </div>

      <div className="relative z-[1] min-w-0">
        <PricingSpacesPreview
          spacesIncluded={spacesIncluded}
        />
      </div>

      <ul className="relative z-[1] mt-7 flex-1 space-y-4 border-t border-border/60 pt-7 sm:mt-8 sm:pt-8">
        {features.map((feature) => (
          <li
            key={feature}
            className="flex items-start gap-3"
          >
            <div
              className={cn(
                "mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-background shadow-sm",
                styles.check,
              )}
            >
              <Check
                className="h-4 w-4"
                aria-hidden="true"
              />
            </div>

            <span className="min-w-0 text-sm leading-6 text-foreground/90 sm:text-base">
              {feature}
            </span>
          </li>
        ))}
      </ul>

      <Link
        href={`/register?plan=${planId}`}
        className={cn(
          buttonVariants({
            variant: highlighted
              ? "default"
              : "outline",
            size: "lg",
          }),
          "relative z-[1] mt-8 h-12 w-full rounded-xl text-sm font-semibold shadow-md transition-all duration-200 active:scale-[0.98] sm:mt-10 sm:h-14 sm:rounded-2xl sm:text-base lg:hover:scale-[1.02] lg:hover:shadow-xl",
          styles.button,
        )}
      >
        {price === "$0"
          ? "Comenzar gratis"
          : `Elegir ${title}`}
      </Link>

      <p className="relative z-[1] mt-4 text-center text-xs text-muted-foreground">
        {spaces}
      </p>
    </article>
  );
}