"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";

import type { Amenity } from "@/types/amenity";

type AmenitySelectorProps = {
  amenities: Amenity[];
  selectedIds: string[];
  onChange: (amenityIds: string[]) => void;
  disabled?: boolean;
};

export function AmenitySelector({
  amenities,
  selectedIds,
  onChange,
  disabled = false,
}: AmenitySelectorProps) {
  const groupedAmenities = amenities.reduce<Record<string, Amenity[]>>(
    (groups, amenity) => {
      const category = amenity.category ?? "Otros";

      if (!groups[category]) {
        groups[category] = [];
      }

      groups[category].push(amenity);

      return groups;
    },
    {}
  );

  function toggleAmenity(amenityId: string, checked: boolean) {
    if (checked) {
      if (!selectedIds.includes(amenityId)) {
        onChange([...selectedIds, amenityId]);
      }

      return;
    }

    onChange(selectedIds.filter((id) => id !== amenityId));
  }

  if (amenities.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        No hay servicios disponibles.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {Object.entries(groupedAmenities).map(([category, categoryAmenities]) => (
        <section key={category} className="space-y-3">
          <h3 className="text-sm font-semibold">{category}</h3>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categoryAmenities.map((amenity) => {
              const checked = selectedIds.includes(amenity.id);
              const checkboxId = `amenity-${amenity.id}`;

              return (
                <Label
                  key={amenity.id}
                  htmlFor={checkboxId}
                  className={[
                    "flex cursor-pointer items-center gap-3 rounded-lg border p-4",
                    "transition-colors hover:bg-muted/50",
                    checked ? "border-primary bg-primary/5" : "",
                    disabled ? "cursor-not-allowed opacity-60" : "",
                  ].join(" ")}
                >
                  <Checkbox
                    id={checkboxId}
                    checked={checked}
                    disabled={disabled}
                    onCheckedChange={(value) =>
                      toggleAmenity(amenity.id, value === true)
                    }
                  />

                  <span className="text-sm font-normal">{amenity.name}</span>
                </Label>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}