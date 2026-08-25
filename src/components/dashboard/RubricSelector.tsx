import { Tags } from "lucide-react";
import type { EstablishmentRubric } from "@/types/rubric";
import { FormSection } from "@/components/dashboard/FormSection";
import { RubricRequestForm } from "@/components/dashboard/RubricRequestForm";

type RubricSelectorProps = {
  rubrics: EstablishmentRubric[];
  selectedIds?: string[];
  publicationTypeLabel: string;
  categorySlug: string;
};

export function RubricSelector({
  rubrics,
  selectedIds = [],
  publicationTypeLabel,
  categorySlug,
}: RubricSelectorProps) {
  return (
    <FormSection
      title="Rubros"
      description={`Elegí entre 1 y 5 rubros que describan tu ${publicationTypeLabel}. Esto ayuda a que las personas lo encuentren en Descubre.`}
      icon={Tags}
    >
      {rubrics.length > 0 ? (
        <div className="grid gap-3 sm:grid-cols-2">
          {rubrics.map((rubric) => (
          <label
            key={rubric.id}
            className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-white p-4 transition hover:border-primary/50 hover:bg-secondary/20"
          >
            <input
              type="checkbox"
              name="rubricIds"
              value={rubric.id}
              defaultChecked={selectedIds.includes(rubric.id)}
              className="size-4 rounded border-border text-primary focus:ring-primary"
            />
            <span className="text-sm font-semibold text-foreground">
              {rubric.name}
            </span>
          </label>
          ))}
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          Todavía no hay rubros disponibles para este tipo de publicación.
        </p>
      )}
      <p className="text-xs leading-5 text-muted-foreground">
        Podés seleccionar varios. Ejemplo: Panadería + Almacén + Despensa.
      </p>
      <RubricRequestForm categorySlug={categorySlug} />
    </FormSection>
  );
}
