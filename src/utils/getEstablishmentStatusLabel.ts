import type { EstablishmentStatus } from "@/types/managedEstablishment";

const statusLabels: Record<
  EstablishmentStatus,
  string
> = {
  draft: "Borrador",
  pending_review: "En revisión",
  rejected: "Rechazado",
  published: "Publicado",
  paused: "Pausado",
  suspended: "Suspendido",
};

export function getEstablishmentStatusLabel(
  status: EstablishmentStatus,
) {
  return statusLabels[status];
}