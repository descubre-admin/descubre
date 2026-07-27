/* eslint-disable @next/next/no-img-element */

import {
  ArrowRight,
  Building2,
  CalendarClock,
  ExternalLink,
  ImageIcon,
  MapPin,
  ShieldCheck,
} from "lucide-react";

import { ActionLink } from "@/components/ui/action-link";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import type { ManagedEstablishment } from "@/types/managedEstablishment";

type EstablishmentCardProps = {
  establishment: ManagedEstablishment;
};

const dateFormatter = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function formatUpdatedAt(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Fecha no disponible";
  }

  return dateFormatter.format(date);
}

function getStatusDescription(
  status: ManagedEstablishment["status"],
): string {
  switch (status) {
    case "published":
      return "Tu establecimiento está visible para los visitantes.";
    case "pending_review":
      return "Tu establecimiento está siendo revisado antes de publicarse.";
    case "draft":
      return "Completá la información necesaria para enviarlo a revisión.";
    case "paused":
      return "La publicación está pausada y no es visible para los visitantes.";
    case "rejected":
      return "La publicación necesita correcciones antes de volver a enviarse.";
    case "suspended":
      return "La publicación se encuentra suspendida y no es visible.";
    default:
      return "Revisá el estado actual de la publicación.";
  }
}

export function EstablishmentCard({
  establishment,
}: EstablishmentCardProps) {
  const isPublished = establishment.status === "published";
  const roleLabel =
    establishment.memberRole === "owner" ? "Propietario" : "Administrador";

  return (
    <Card className="group h-full gap-0 overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-white py-0 shadow-sm ring-0 transition duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl hover:shadow-slate-200/70">
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 sm:aspect-[16/10]">
        {establishment.coverImageUrl ? (
          <img
            src={establishment.coverImageUrl}
            alt={
              establishment.coverImageAlt ?? `Foto de ${establishment.name}`
            }
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition duration-700 ease-out group-hover:scale-[1.045]"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200/70 text-slate-400">
            <div className="flex size-16 items-center justify-center rounded-2xl border border-white/80 bg-white/90 shadow-sm">
              <ImageIcon className="size-7" />
            </div>
            <p className="mt-3 text-sm font-semibold">Sin foto de portada</p>
            <p className="mt-1 text-xs text-slate-400">
              Agregala para destacar tu publicación
            </p>
          </div>
        )}

        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4">
          <StatusBadge
            status={establishment.status}
            className="shadow-sm backdrop-blur"
          />

          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur">
            <ShieldCheck className="size-3.5" />
            {roleLabel}
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-950/55 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">
            {establishment.categoryName}
          </p>
          <h2 className="mt-1 line-clamp-2 text-xl font-semibold leading-tight drop-shadow-sm">
            {establishment.name}
          </h2>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="grid gap-3 text-sm text-slate-600 sm:grid-cols-2">
          <div className="flex min-w-0 items-center gap-2.5 rounded-2xl bg-slate-50 px-3.5 py-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white text-slate-500 shadow-sm">
              <MapPin className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Ubicación
              </p>
              <p className="truncate font-medium text-slate-700">
                {establishment.cityName}
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-center gap-2.5 rounded-2xl bg-slate-50 px-3.5 py-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white text-slate-500 shadow-sm">
              <CalendarClock className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                Actualizado
              </p>
              <p className="truncate font-medium text-slate-700">
                {formatUpdatedAt(establishment.updatedAt)}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-3 rounded-2xl border border-slate-200/80 px-4 py-3.5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-white">
            <Building2 className="size-4" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-slate-500">
              Estado de la publicación
            </p>
            <p className="mt-0.5 text-sm font-medium text-slate-800">
              {getStatusDescription(establishment.status)}
            </p>
          </div>
        </div>

        <div className="mt-auto grid gap-3 border-t border-slate-100 pt-5 sm:grid-cols-2">
          <ActionLink
            href={`/dashboard/establishments/${establishment.id}`}
            className="w-full justify-center bg-slate-950 text-white shadow-sm hover:bg-slate-800"
          >
            Administrar
            <ArrowRight className="size-4" />
          </ActionLink>

          {isPublished ? (
            <ActionLink
              href={`/establishments/${establishment.slug}`}
              variant="outline"
              className="w-full justify-center border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              Ver publicación
              <ExternalLink className="size-4" />
            </ActionLink>
          ) : (
            <div className="hidden sm:block" aria-hidden="true" />
          )}
        </div>
      </div>
    </Card>
  );
}
