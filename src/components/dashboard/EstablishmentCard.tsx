import Link from "next/link";
import {
  Building2,
  MapPin,
  Settings,
} from "lucide-react";

import type { ManagedEstablishment } from "@/types/managedEstablishment";
import { getEstablishmentStatusLabel } from "@/utils/getEstablishmentStatusLabel";

type EstablishmentCardProps = {
  establishment: ManagedEstablishment;
};

const statusClassNames = {
  draft:
    "border-slate-200 bg-slate-100 text-slate-700",
  pending_review:
    "border-amber-200 bg-amber-50 text-amber-700",
  rejected:
    "border-red-200 bg-red-50 text-red-700",
  published:
    "border-emerald-200 bg-emerald-50 text-emerald-700",
  paused:
    "border-orange-200 bg-orange-50 text-orange-700",
  suspended:
    "border-red-200 bg-red-50 text-red-700",
};

export function EstablishmentCard({
  establishment,
}: EstablishmentCardProps) {
  return (
    <article className="rounded-2xl border bg-white p-6 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-slate-100">
            <Building2 className="size-5 text-slate-700" />
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-slate-950">
              {establishment.name}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {establishment.categoryName}
            </p>
          </div>
        </div>

        <span
          className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium ${
            statusClassNames[establishment.status]
          }`}
        >
          {getEstablishmentStatusLabel(
            establishment.status,
          )}
        </span>
      </div>

      <div className="mt-6 flex items-center gap-2 text-sm text-slate-600">
        <MapPin className="size-4" />
        <span>{establishment.cityName}</span>
      </div>

      <div className="mt-6 border-t pt-5">
        <Link
          href={`/dashboard/establishments/${establishment.id}`}
          className="inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:text-sky-800"
        >
          <Settings className="size-4" />
          Administrar
        </Link>
      </div>
    </article>
  );
}