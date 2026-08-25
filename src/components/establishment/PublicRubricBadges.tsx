import type { PublicRubric } from "@/repositories/publicEstablishmentRepository";

export function PublicRubricBadges({
  rubrics,
}: {
  rubrics: PublicRubric[];
}) {
  if (rubrics.length === 0) {
    return null;
  }

  return (
    <div
      className="flex flex-wrap gap-2"
      aria-label="Rubros"
    >
      {rubrics.map((rubric) => (
        <span
          key={rubric.id}
          className="rounded-full border border-primary/15 bg-secondary/70 px-3 py-1 text-xs font-bold text-primary sm:text-sm"
        >
          {rubric.name}
        </span>
      ))}
    </div>
  );
}
