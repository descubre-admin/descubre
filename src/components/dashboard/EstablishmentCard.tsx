/* eslint-disable @next/next/no-img-element */

import { getPublicEstablishmentPath } from "@/utils/publicEstablishmentPath";

import {
  ArrowRight,
  Building2,
  CalendarClock,
  CircleAlert,
  CircleCheckBig,
  Clock3,
  ExternalLink,
  FilePenLine,
  ImageIcon,
  MapPin,
  PauseCircle,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";

import { ActionLink } from "@/components/ui/action-link";
import { Card } from "@/components/ui/card";
import { StatusBadge } from "@/components/ui/status-badge";
import type {
  EstablishmentStatus,
  ManagedEstablishment,
} from "@/types/managedEstablishment";

type EstablishmentCardProps = {
  establishment: ManagedEstablishment;
};

const dateFormatter = new Intl.DateTimeFormat(
  "es-AR",
  {
    day: "2-digit",
    month: "short",
    year: "numeric",
  },
);

export function EstablishmentCard({
  establishment,
}: EstablishmentCardProps) {
  const isPublished =
    establishment.status === "published";

  const roleLabel =
    establishment.memberRole === "owner"
      ? "Propietario"
      : "Administrador";

  const statusInformation =
    getStatusInformation(establishment.status);

  const StatusIcon = statusInformation.icon;

  return (
    <Card className="group h-full gap-0 overflow-hidden rounded-[1.75rem] border border-border/80 bg-white py-0 shadow-sm ring-0 transition duration-300 hover:-translate-y-1 hover:border-border hover:shadow-xl hover:shadow-primary/10">
      <div className="relative aspect-[4/3] overflow-hidden bg-muted sm:aspect-[16/10]">
        {establishment.coverImageUrl ? (
          <img
            src={establishment.coverImageUrl}
            alt={
              establishment.coverImageAlt ??
              `Foto de ${establishment.name}`
            }
            loading="lazy"
            decoding="async"
            className="size-full object-cover transition duration-700 ease-out group-hover:scale-[1.045]"
          />
        ) : (
          <div className="flex size-full flex-col items-center justify-center bg-gradient-to-br from-muted to-border/70 px-6 text-center text-muted-foreground/70">
            <div className="flex size-16 items-center justify-center rounded-2xl border border-white/80 bg-white/90 shadow-sm">
              <ImageIcon
                className="size-7"
                aria-hidden
              />
            </div>

            <p className="mt-3 text-sm font-semibold text-muted-foreground">
              Sin foto de portada
            </p>

            <p className="mt-1 max-w-52 text-xs leading-5 text-muted-foreground/70">
              Agregá una imagen para destacar la
              publicación.
            </p>
          </div>
        )}

        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D2B45]/75 via-[#0D2B45]/5 to-[#0D2B45]/10"
          aria-hidden
        />

        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4">
          <StatusBadge
            status={establishment.status}
            className="bg-white/95 shadow-sm backdrop-blur"
          />

          <div className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/95 px-3 py-1.5 text-xs font-semibold text-foreground/80 shadow-sm backdrop-blur">
            <ShieldCheck
              className="size-3.5"
              aria-hidden
            />

            {roleLabel}
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-5 text-white">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">
            {establishment.categoryName}
          </p>

          <h2 className="mt-1 line-clamp-2 text-xl font-bold leading-tight drop-shadow-sm">
            {establishment.name}
          </h2>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="grid gap-3 text-sm text-muted-foreground sm:grid-cols-2">
          <InformationItem
            icon={
              <MapPin
                className="size-4"
                aria-hidden
              />
            }
            label="Ubicación"
            value={establishment.cityName}
          />

          <InformationItem
            icon={
              <CalendarClock
                className="size-4"
                aria-hidden
              />
            }
            label="Actualizado"
            value={formatUpdatedAt(
              establishment.updatedAt,
            )}
          />
        </div>

        <div
          className={`mt-5 flex items-start gap-3 rounded-2xl border px-4 py-4 ${statusInformation.className}`}
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm">
            <StatusIcon
              className="size-5"
              aria-hidden
            />
          </span>

          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-wide opacity-70">
              Estado de la publicación
            </p>

            <p className="mt-1 text-sm font-semibold leading-6">
              {statusInformation.description}
            </p>
          </div>
        </div>

        <div
          className={`mt-auto grid gap-3 border-t border-border/60 pt-5 ${
            isPublished
              ? "sm:grid-cols-2"
              : "grid-cols-1"
          }`}
        >
          <ActionLink
            href={`/dashboard/establishments/${establishment.id}`}
            className="w-full justify-center bg-[#0D2B45] text-white shadow-sm hover:bg-[#173C59]"
          >
            {getPrimaryActionLabel(
              establishment.status,
            )}

            <ArrowRight
              className="size-4"
              aria-hidden
            />
          </ActionLink>

          {isPublished && (
            <ActionLink
              href={getPublicEstablishmentPath(establishment.citySlug, establishment.slug)}
              variant="outline"
              className="w-full justify-center border-border text-foreground/80 hover:border-border hover:bg-background"
            >
              Ver publicación

              <ExternalLink
                className="size-4"
                aria-hidden
              />
            </ActionLink>
          )}
        </div>
      </div>
    </Card>
  );
}

type InformationItemProps = {
  icon: React.ReactNode;
  label: string;
  value: string;
};

function InformationItem({
  icon,
  label,
  value,
}: InformationItemProps) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 rounded-2xl bg-background px-3.5 py-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-white text-muted-foreground shadow-sm">
        {icon}
      </span>

      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground/70">
          {label}
        </p>

        <p
          className="truncate font-medium text-foreground/80"
          title={value}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

type StatusInformation = {
  description: string;
  className: string;
  icon: typeof Building2;
};

function getStatusInformation(
  status: EstablishmentStatus,
): StatusInformation {
  switch (status) {
    case "published":
      return {
        description:
          "Tu establecimiento está visible para los visitantes.",
        className:
          "border-primary/25 bg-secondary text-primary",
        icon: CircleCheckBig,
      };

    case "pending_review":
      return {
        description:
          "La publicación está pendiente de revisión.",
        className:
          "border-amber-200 bg-amber-50 text-amber-800",
        icon: Clock3,
      };

    case "draft":
      return {
        description:
          "Completá la información y las fotos para poder publicarlo.",
        className:
          "border-border bg-background text-foreground/80",
        icon: FilePenLine,
      };

    case "paused":
      return {
        description:
          "La publicación está pausada y no es visible para los visitantes.",
        className:
          "border-orange-200 bg-orange-50 text-orange-800",
        icon: PauseCircle,
      };

    case "rejected":
      return {
        description:
          "La publicación necesita correcciones antes de publicarse.",
        className:
          "border-red-200 bg-red-50 text-red-800",
        icon: CircleAlert,
      };

    case "suspended":
      return {
        description:
          "La publicación se encuentra suspendida y no es visible.",
        className:
          "border-red-200 bg-red-50 text-red-800",
        icon: ShieldAlert,
      };
  }
}

function getPrimaryActionLabel(
  status: EstablishmentStatus,
): string {
  switch (status) {
    case "draft":
      return "Completar publicación";

    case "published":
      return "Administrar";

    case "pending_review":
      return "Ver detalles";

    case "paused":
      return "Administrar";

    case "rejected":
      return "Corregir publicación";

    case "suspended":
      return "Ver detalles";
  }
}

function formatUpdatedAt(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Fecha no disponible";
  }

  return dateFormatter.format(date);
}