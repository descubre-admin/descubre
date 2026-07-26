import type { Amenity } from "@/types/amenity";

type AmenitySelectorProps = {
  amenities: Amenity[];
  selectedIds?: string[];
  disabled?: boolean;
};

export function AmenitySelector({
  amenities,
  selectedIds = [],
  disabled = false,
}: AmenitySelectorProps) {
  const groupedAmenities = amenities.reduce<
    Record<string, Amenity[]>
  >((groups, amenity) => {
    const category =
      amenity.category?.trim() || "Otros";

    if (!groups[category]) {
      groups[category] = [];
    }

    groups[category].push(amenity);

    return groups;
  }, {});

  if (amenities.length === 0) {
    return (
      <p className="text-sm text-slate-500">
        No hay servicios disponibles.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      {Object.entries(groupedAmenities).map(
        ([category, categoryAmenities]) => (
          <section
            key={category}
            className="space-y-3"
          >
            <h3 className="text-sm font-semibold text-slate-950">
              {category}
            </h3>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {categoryAmenities.map((amenity) => {
                const checkboxId =
                  `amenity-${amenity.id}`;

                return (
                  <label
                    key={amenity.id}
                    htmlFor={checkboxId}
                    className={[
                      "flex cursor-pointer items-center gap-3 rounded-xl border p-4",
                      "transition hover:bg-slate-50",
                      disabled
                        ? "cursor-not-allowed opacity-60"
                        : "",
                    ].join(" ")}
                  >
                    <input
                      id={checkboxId}
                      name="amenityIds"
                      type="checkbox"
                      value={amenity.id}
                      defaultChecked={selectedIds.includes(
                        amenity.id,
                      )}
                      disabled={disabled}
                      className="size-4 rounded border-slate-300"
                    />

                    <span className="text-sm text-slate-700">
                      {amenity.name}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
        ),
      )}
    </div>
  );
}