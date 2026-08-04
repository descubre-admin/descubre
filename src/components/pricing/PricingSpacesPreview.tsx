import {
  Coffee,
  Home,
  Plus,
  Store,
} from "lucide-react";

import { SpaceMiniCard } from "./SpaceMiniCard";

type PricingSpacesPreviewProps = {
  spacesIncluded: number;
};

const previewSpaces = [
  {
    icon: Home,
    title: "Cabaña",
  },
  {
    icon: Store,
    title: "Negocio",
  },
  {
    icon: Coffee,
    title: "Café",
  },
];

export function PricingSpacesPreview({
  spacesIncluded,
}: PricingSpacesPreviewProps) {
  const isFreePlan = spacesIncluded === 1;

  const visibleSpaces = previewSpaces.slice(
    0,
    Math.min(spacesIncluded, previewSpaces.length),
  );

  const remainingSpaces =
    spacesIncluded - visibleSpaces.length;

  return (
    <div className="mt-7 min-w-0 rounded-3xl border border-border/70 bg-gradient-to-b from-muted/50 to-background p-4 sm:mt-8 sm:p-5">
      <div className="text-center">
        <p className="text-5xl font-black tracking-tight text-primary sm:text-6xl">
          {spacesIncluded}
        </p>

        <p className="mt-1 text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground sm:text-sm sm:tracking-[0.2em]">
          {spacesIncluded === 1
            ? "Espacio"
            : "Espacios"}
        </p>

        <p className="mt-3 text-sm text-muted-foreground">
          {isFreePlan
            ? "Elegí un negocio o un alojamiento"
            : "Administralos desde una sola cuenta"}
        </p>
      </div>

      {isFreePlan ? (
        <div className="mt-6 grid grid-cols-2 gap-3">
          <SpaceMiniCard
            icon={Store}
            title="Negocio"
          />

          <SpaceMiniCard
            icon={Home}
            title="Cabaña"
          />
        </div>
      ) : (
        <div className="mt-6 grid min-w-0 grid-cols-3 gap-2 sm:gap-3">
          {visibleSpaces.map((space) => (
            <SpaceMiniCard
              key={space.title}
              icon={space.icon}
              title={space.title}
            />
          ))}

          {remainingSpaces > 0 && (
            <div className="flex min-h-20 min-w-0 flex-col items-center justify-center rounded-2xl border border-dashed border-primary/30 bg-primary/5 px-2 sm:min-h-24">
              <Plus
                className="h-5 w-5 text-primary"
                aria-hidden="true"
              />

              <span className="mt-2 text-sm font-bold text-primary">
                +{remainingSpaces}
              </span>
            </div>
          )}
        </div>
      )}

      {isFreePlan && (
        <p className="mt-4 text-center text-xs font-medium text-muted-foreground">
          Podés administrar uno de los dos
        </p>
      )}
    </div>
  );
}