import type { EstablishmentStatus } from "@/types/managedEstablishment";
import { getEstablishmentStatusLabel } from "@/utils/getEstablishmentStatusLabel";
import { cn } from "@/lib/utils";

const statusClassNames: Record<EstablishmentStatus, string> = {
  draft: "border-slate-200 bg-slate-100 text-slate-700",
  pending_review: "border-amber-200 bg-amber-50 text-amber-700",
  rejected: "border-red-200 bg-red-50 text-red-700",
  published: "border-emerald-200 bg-emerald-50 text-emerald-700",
  paused: "border-orange-200 bg-orange-50 text-orange-700",
  suspended: "border-red-200 bg-red-50 text-red-700",
};

type StatusBadgeProps = {
  status: EstablishmentStatus;
  className?: string;
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-semibold shadow-sm",
        statusClassNames[status],
        className,
      )}
    >
      {getEstablishmentStatusLabel(status)}
    </span>
  );
}
