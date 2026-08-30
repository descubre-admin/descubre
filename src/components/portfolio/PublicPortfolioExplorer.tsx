"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  BedDouble,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  MessageCircle,
  Search,
  Share2,
  Users,
  X,
} from "lucide-react";

import { BrandLogo } from "@/components/brand/BrandLogo";
import { trackPortfolioEvent } from "@/components/portfolio/PortfolioViewTracker";
import { PortfolioImageCarousel } from "@/components/portfolio/PortfolioImageCarousel";
import { PortfolioDateRangePicker } from "@/components/portfolio/PortfolioDateRangePicker";
import type { AccommodationListing } from "@/types/accommodationListing";
import { getPublicEstablishmentPath } from "@/utils/publicEstablishmentPath";

type PortfolioAccommodation = AccommodationListing & {
  isPortfolioFeatured?: boolean;
};

type PublicPortfolio = {
  slug: string;
  title: string;
  description: string | null;
  whatsapp: string | null;
  host: {
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
  } | null;
  accommodations: PortfolioAccommodation[];
};

function rangesOverlap(
  start: string,
  end: string,
  period: { startDate: string; endDate: string },
) {
  return start <= period.endDate && end > period.startDate;
}

function availableForSearch(
  accommodation: AccommodationListing,
  start: string,
  end: string,
  guests: number,
) {
  if (!accommodation.isAvailable) return false;

  if ((accommodation.units?.length ?? 0) > 0) {
    return accommodation.units!.some(
      (unit) =>
        unit.isAvailable &&
        unit.capacity >= guests &&
        (!start ||
          !end ||
          !unit.blockedPeriods.some((period) =>
            rangesOverlap(start, end, period),
          )),
    );
  }

  if (accommodation.capacity < guests) return false;
  if (!start || !end) return true;

  return !(accommodation.blockedPeriods ?? []).some((period) =>
    rangesOverlap(start, end, period),
  );
}

function nextDaysAvailability(accommodation: AccommodationListing) {
  const result: Array<{ label: string; number: string; available: boolean }> = [];
  const today = new Date();
  today.setHours(12, 0, 0, 0);

  for (let offset = 0; offset < 7; offset += 1) {
    const date = new Date(today);
    date.setDate(today.getDate() + offset);
    const next = new Date(date);
    next.setDate(date.getDate() + 1);
    const start = date.toISOString().slice(0, 10);
    const end = next.toISOString().slice(0, 10);

    result.push({
      label: new Intl.DateTimeFormat("es-AR", { weekday: "narrow" }).format(date),
      number: new Intl.DateTimeFormat("es-AR", { day: "2-digit" }).format(date),
      available: availableForSearch(accommodation, start, end, 1),
    });
  }

  return result;
}

function monthCells(accommodation: AccommodationListing, month: Date) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const prefix = first.getDay();
  const cells: Array<{ day: number | null; available: boolean }> = [];

  for (let index = 0; index < prefix; index += 1) {
    cells.push({ day: null, available: false });
  }

  for (let day = 1; day <= last.getDate(); day += 1) {
    const startDate = new Date(month.getFullYear(), month.getMonth(), day, 12);
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 1);
    const start = startDate.toISOString().slice(0, 10);
    const end = endDate.toISOString().slice(0, 10);

    cells.push({
      day,
      available: availableForSearch(accommodation, start, end, 1),
    });
  }

  return cells;
}

function formatPrice(value: number | null, currencyCode: string) {
  if (value === null) return "Consultar precio";

  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: currencyCode,
    maximumFractionDigits: 0,
  }).format(value);
}

function formatShortDate(value: string) {
  if (!value) return "";
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "short",
  }).format(new Date(`${value}T12:00:00`));
}

function getAccommodationReferencePrice(accommodation: AccommodationListing) {
  const complex = (accommodation.units?.length ?? 0) > 0;
  return complex && accommodation.minUnitPricePerNight !== null
    ? accommodation.minUnitPricePerNight ?? accommodation.pricePerNight
    : accommodation.pricePerNight;
}

function getNightCount(start: string, end: string) {
  if (!start || !end) return 0;
  const startDate = new Date(`${start}T12:00:00`);
  const endDate = new Date(`${end}T12:00:00`);
  const difference = endDate.getTime() - startDate.getTime();
  return Math.max(0, Math.round(difference / 86_400_000));
}

export function PublicPortfolioExplorer({
  portfolio,
}: {
  portfolio: PublicPortfolio;
}) {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [guests, setGuests] = useState(2);
  const [searched, setSearched] = useState(false);
  const [copied, setCopied] = useState(false);
  const [calendarAccommodationId, setCalendarAccommodationId] =
    useState<string | null>(null);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date());
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    () => new Set(),
  );

  const results = useMemo(
    () =>
      portfolio.accommodations.filter((accommodation) =>
        availableForSearch(
          accommodation,
          searched ? start : "",
          searched ? end : "",
          searched ? guests : 1,
        ),
      ),
    [portfolio.accommodations, start, end, guests, searched],
  );

  const selectedAccommodations = useMemo(
    () =>
      results.filter((accommodation) => selectedIds.has(accommodation.id)),
    [results, selectedIds],
  );

  const nights = getNightCount(start, end);

  const whatsapp = portfolio.whatsapp?.replace(/\D/g, "") ?? "";
  const selectedLines = selectedAccommodations.map((accommodation) => {
    const price = getAccommodationReferencePrice(accommodation);
    const estimate =
      price !== null && nights > 0
        ? `${formatPrice(price * nights, accommodation.currencyCode)} estimados por ${nights} ${nights === 1 ? "noche" : "noches"}`
        : "precio a consultar";

    return `• ${accommodation.name}: ${estimate}`;
  });

  const whatsappText =
    selectedAccommodations.length > 0
      ? [
          "Hola, vi tu portafolio en Descubre y quisiera consultar estas opciones:",
          "",
          ...selectedLines,
          "",
          start && end
            ? `Fechas: ${start} al ${end} · ${guests} ${guests === 1 ? "huésped" : "huéspedes"}.`
            : `Huéspedes: ${guests}.`,
          "",
          "¿Me confirmás disponibilidad y precio final?",
        ].join("\n")
      : searched && start && end
        ? `Hola, vi tu portafolio en Descubre. Busco alojamiento del ${start} al ${end} para ${guests} personas. Vi ${results.length} opciones disponibles.`
        : "Hola, vi tu portafolio en Descubre y quisiera consultar disponibilidad.";

  const whatsappHref = whatsapp
    ? `https://wa.me/${whatsapp}?text=${encodeURIComponent(whatsappText)}`
    : null;

  function runSearch() {
    if (start && end && end <= start) return;
    setSearched(true);
  }

  function clearSearch() {
    setStart("");
    setEnd("");
    setGuests(2);
    setSearched(false);
    setSelectedIds(new Set());
  }

  async function copyPortfolio() {
    if (typeof window === "undefined") return;
    await navigator.clipboard?.writeText(window.location.href);
    trackPortfolioEvent(portfolio.slug, "share");
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  function openCalendar(accommodationId: string) {
    setCalendarAccommodationId(accommodationId);
    setCalendarMonth(new Date());
  }

  function toggleSelection(accommodationId: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(accommodationId)) {
        next.delete(accommodationId);
      } else {
        next.add(accommodationId);
      }
      return next;
    });
  }

  function renderAvailabilityStrip(accommodation: AccommodationListing) {
    const days = nextDaysAvailability(accommodation);

    return (
      <div className="rounded-2xl border border-border/70 bg-muted/30 p-3.5">
        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-muted-foreground">
            <CalendarDays className="size-4 text-primary" />
            Próximos 7 días
          </div>
          <button
            type="button"
            onClick={() => openCalendar(accommodation.id)}
            className="text-xs font-extrabold text-primary hover:underline"
          >
            Ver mes
          </button>
        </div>

        <div className="mt-3 grid grid-cols-7 gap-1.5">
          {days.map((day, index) => (
            <div
              key={`${day.number}-${index}`}
              className={[
                "rounded-xl px-1 py-2 text-center",
                day.available
                  ? "bg-emerald-500/12"
                  : "bg-background/70",
              ].join(" ")}
            >
              <p className="text-[10px] font-extrabold uppercase text-muted-foreground">
                {day.label}
              </p>
              <p className="mt-0.5 text-xs font-black text-foreground">
                {day.number}
              </p>
              <span
                className={[
                  "mx-auto mt-1.5 block size-1.5 rounded-full",
                  day.available ? "bg-emerald-500" : "bg-muted-foreground/35",
                ].join(" ")}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  function renderCard(accommodation: PortfolioAccommodation, priority = false) {
    const publicPath = getPublicEstablishmentPath(
      accommodation.citySlug,
      accommodation.slug,
    );
    const complex = (accommodation.units?.length ?? 0) > 0;
    const price =
      complex && accommodation.minUnitPricePerNight !== null
        ? accommodation.minUnitPricePerNight ?? accommodation.pricePerNight
        : accommodation.pricePerNight;
    const isSelected = selectedIds.has(accommodation.id);
    const stayEstimate =
      price !== null && nights > 0 ? price * nights : null;

    return (
      <article
        key={accommodation.id}
        className="group overflow-hidden rounded-[30px] border border-border bg-card shadow-sm transition duration-300 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5"
      >
        <div className="grid lg:grid-cols-[1.08fr_.92fr]">
          <div className="relative min-h-[250px] overflow-hidden bg-muted sm:min-h-[350px] lg:min-h-[390px]">
            <PortfolioImageCarousel
              images={
                accommodation.galleryImages?.length
                  ? accommodation.galleryImages
                  : accommodation.coverImageUrl
                    ? [
                        {
                          url: accommodation.coverImageUrl,
                          alt: accommodation.coverImageAlt,
                        },
                      ]
                    : []
              }
              featured
              priority={priority}
            />

            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/45 via-black/5 to-transparent" />

            <span className="pointer-events-none absolute left-5 top-5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-extrabold text-emerald-700 shadow-md backdrop-blur">
              Disponible
            </span>
          </div>

          <div className="flex flex-col p-4 sm:p-7">
            <div className="flex-1">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[.12em] text-primary">
                    {complex
                      ? `${accommodation.unitCount ?? accommodation.units?.length ?? 0} unidades`
                      : "Alojamiento individual"}
                  </p>

                  <h2 className="mt-2 text-[1.35rem] font-black leading-tight tracking-tight text-foreground sm:text-3xl">
                    {accommodation.name}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => toggleSelection(accommodation.id)}
                  className={[
                    "inline-flex min-h-10 w-full shrink-0 items-center justify-center gap-2 rounded-xl border px-3.5 text-xs font-extrabold transition sm:w-auto",
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-foreground hover:border-primary/40",
                  ].join(" ")}
                >
                  <CheckCircle2 className="size-4" />
                  {isSelected ? "Seleccionada" : "Seleccionar"}
                </button>
              </div>

              {accommodation.address ? (
                <p className="mt-3 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="size-4 text-primary" />
                  {accommodation.address}
                </p>
              ) : null}

              <div className="mt-5 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-muted/60 px-3 py-1.5 text-sm font-semibold text-foreground">
                  <Users className="size-4 text-primary" />
                  Hasta{" "}
                  {complex
                    ? accommodation.maxUnitCapacity ?? accommodation.capacity
                    : accommodation.capacity}
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-muted/60 px-3 py-1.5 text-sm font-semibold text-foreground">
                  <BedDouble className="size-4 text-primary" />
                  {accommodation.bedrooms} dorm.
                </span>
              </div>

              <div className="mt-5">
                {renderAvailabilityStrip(accommodation)}
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-4 border-t border-border pt-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">
                  {complex ? "Desde" : "Por noche"}
                </p>
                <p className="mt-1 text-2xl font-black text-foreground">
                  {formatPrice(price, accommodation.currencyCode)}
                </p>
                {stayEstimate !== null ? (
                  <p className="mt-1 text-xs font-semibold text-primary">
                    {formatPrice(stayEstimate, accommodation.currencyCode)} estimados por la estadía
                  </p>
                ) : null}
              </div>

              <div className="grid w-full grid-cols-1 gap-2 min-[430px]:grid-cols-2 sm:flex sm:w-auto sm:flex-wrap">
                <button
                  type="button"
                  onClick={() => openCalendar(accommodation.id)}
                  className="inline-flex min-h-11 w-full items-center justify-center whitespace-normal rounded-xl border border-border bg-background px-3 py-2 text-sm font-extrabold leading-tight text-foreground sm:w-auto sm:px-4"
                >
                  Ver calendario
                </button>

                <Link
                  href={publicPath}
                  onClick={() =>
                    trackPortfolioEvent(
                      portfolio.slug,
                      "property_click",
                      accommodation.id,
                    )
                  }
                  className="inline-flex min-h-11 w-full items-center justify-center whitespace-normal rounded-xl bg-primary px-3 py-2 text-sm font-extrabold leading-tight text-primary-foreground shadow-sm sm:w-auto sm:px-5"
                >
                  Ver alojamiento
                </Link>
              </div>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <main className="min-h-screen bg-background pb-24 sm:pb-0">
      <header className="relative overflow-hidden bg-[#0D2B45] text-white">
        <div className="absolute -right-24 -top-24 size-72 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 size-64 rounded-full bg-cyan-400/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-8 sm:px-6 sm:pb-28 sm:pt-11">
          <div className="flex items-center justify-between gap-4">
            <BrandLogo
              inverse
              className="select-none"
              markClassName="size-9"
              textClassName="scale-90 origin-left"
            />
            <button
              onClick={copyPortfolio}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 text-sm font-bold text-white backdrop-blur transition hover:bg-white/15"
            >
              {copied ? (
                <CheckCircle2 className="size-4" />
              ) : (
                <Share2 className="size-4" />
              )}
              <span className="hidden sm:inline">
                {copied ? "Link copiado" : "Compartir"}
              </span>
            </button>
          </div>

          <div className="mt-8 max-w-3xl">
            <span className="inline-flex rounded-full border border-white/10 bg-white/8 px-3 py-1.5 text-xs font-bold uppercase tracking-[.14em] text-white/75">
              Portafolio en Descubre
            </span>
            <h1 className="mt-4 text-[2.15rem] font-black leading-[1.05] tracking-[-0.035em] sm:text-5xl lg:text-6xl">
              {portfolio.title}
            </h1>
            {portfolio.description ? (
              <p className="mt-4 max-w-2xl text-base leading-7 text-white/72 sm:text-lg">
                {portfolio.description}
              </p>
            ) : null}

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold text-white/65">
              <span>
                {portfolio.accommodations.length}{" "}
                {portfolio.accommodations.length === 1
                  ? "alojamiento"
                  : "alojamientos"}
              </span>
              <span className="hidden size-1 rounded-full bg-white/30 sm:block" />
              <span>Disponibilidad actualizada desde Descubre</span>
            </div>

            {portfolio.host ? (
              <div className="mt-7 flex max-w-xl items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] p-3.5 backdrop-blur">
                <div className="relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/10 ring-2 ring-white/10">
                  {portfolio.host.avatarUrl ? (
                    <Image
                      src={portfolio.host.avatarUrl}
                      alt={`${portfolio.host.firstName} ${portfolio.host.lastName}`.trim() || "Anfitrión"}
                      fill
                      sizes="48px"
                      className="object-cover"
                    />
                  ) : (
                    <span className="text-sm font-black text-white">
                      {(portfolio.host.firstName?.[0] ?? "")}
                      {(portfolio.host.lastName?.[0] ?? "")}
                    </span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-extrabold uppercase tracking-[.12em] text-white/50">
                    Anfitrión
                  </p>
                  <p className="mt-0.5 truncate font-extrabold text-white">
                    {[portfolio.host.firstName, portfolio.host.lastName].filter(Boolean).join(" ") || "Anfitrión"}
                  </p>
                  <p className="mt-0.5 text-xs text-white/60">
                    Atención directa desde este portafolio
                  </p>
                </div>

                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    onClick={() => trackPortfolioEvent(portfolio.slug, "whatsapp_click")}
                    target="_blank"
                    rel="noreferrer"
                    className="hidden min-h-10 shrink-0 items-center gap-2 rounded-xl bg-[#25D366] px-3 text-xs font-extrabold text-white sm:inline-flex"
                  >
                    <MessageCircle className="size-4" />
                    Consultar
                  </a>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </header>

      <section className="relative z-20 -mt-14 px-4 sm:-mt-16 sm:px-6">
        <div className="mx-auto max-w-6xl rounded-[22px] border border-border/80 bg-card p-3.5 shadow-xl shadow-black/8 sm:rounded-[26px] sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Search className="size-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-foreground">
                Encontrá qué está disponible
              </h2>
              <p className="text-xs text-muted-foreground">
                Elegí fechas y cantidad de huéspedes.
              </p>
            </div>
          </div>

          <div className="grid gap-3 md:grid-cols-[1.45fr_.72fr_auto]">
            <PortfolioDateRangePicker
              startDate={start}
              endDate={end}
              onChange={(nextStart, nextEnd) => {
                setStart(nextStart);
                setEnd(nextEnd);
                setSearched(false);
                setSelectedIds(new Set());
              }}
            />

            <label className="rounded-2xl border border-border bg-background px-3.5 py-2.5">
              <span className="text-[11px] font-extrabold uppercase tracking-[.08em] text-muted-foreground">
                Huéspedes
              </span>
              <div className="mt-1 flex items-center gap-2">
                <Users className="size-4 text-primary" />
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={guests}
                  onChange={(event) => {
                    setGuests(Math.max(1, Number(event.target.value) || 1));
                    setSearched(false);
                    setSelectedIds(new Set());
                  }}
                  className="min-h-7 min-w-0 flex-1 bg-transparent text-sm font-bold text-foreground outline-none"
                />
              </div>
            </label>

            <button
              type="button"
              onClick={runSearch}
              disabled={!start || !end || end <= start}
              className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl bg-primary px-5 text-sm font-extrabold text-primary-foreground shadow-sm transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Search className="size-4" />
              Buscar
            </button>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        {searched ? (
          <div className="mb-7 flex flex-col gap-3 rounded-2xl border border-primary/15 bg-primary/5 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-extrabold text-foreground">
                {results.length > 0
                  ? `${results.length} ${results.length === 1 ? "opción disponible" : "opciones disponibles"}`
                  : "No encontramos disponibilidad"}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatShortDate(start)} → {formatShortDate(end)} · {guests}{" "}
                {guests === 1 ? "huésped" : "huéspedes"}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 text-sm">
              {results.length > 0 && whatsappHref ? (
                <a
                  href={whatsappHref}
                  onClick={() =>
                    trackPortfolioEvent(portfolio.slug, "whatsapp_click")
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="font-extrabold text-primary hover:underline"
                >
                  Consultar opciones →
                </a>
              ) : null}
              <button
                type="button"
                onClick={clearSearch}
                className="font-bold text-muted-foreground hover:text-foreground"
              >
                Limpiar
              </button>
            </div>
          </div>
        ) : (
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.14em] text-primary">
                Alojamientos
              </p>
              <h2 className="mt-1 text-2xl font-black tracking-tight text-foreground sm:text-3xl">
                Explorá las opciones
              </h2>
            </div>
            <p className="hidden text-sm text-muted-foreground sm:block">
              {results.length} disponibles para consultar
            </p>
          </div>
        )}
        {results.length > 0 ? (
          <div className="mb-5 rounded-2xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
            <strong className="text-foreground">¿Querés comparar opciones?</strong>{" "}
            Seleccioná una o varias propiedades y te armamos una consulta lista para enviar por WhatsApp.
          </div>
        ) : null}

        <div className="space-y-4 sm:space-y-6">
          {results.map((accommodation, index) =>
            renderCard(accommodation, index === 0),
          )}
        </div>

        {results.length === 0 ? (
          <div className="rounded-[28px] border border-dashed border-border bg-card p-10 text-center sm:p-14">
            <div className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <CalendarDays className="size-6" />
            </div>
            <h2 className="mt-4 text-xl font-black text-foreground">
              Probá con otras fechas
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              La disponibilidad se calcula directamente con los calendarios
              actuales de cada propiedad.
            </p>
            <button
              type="button"
              onClick={clearSearch}
              className="mt-5 rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-bold text-foreground"
            >
              Ver todos los alojamientos
            </button>
          </div>
        ) : null}
      </section>

      {selectedAccommodations.length > 0 ? (
        <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
          <div className="rounded-[28px] border border-primary/20 bg-card p-5 shadow-lg shadow-primary/5 sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[.12em] text-primary">
                  Consulta preparada
                </p>
                <h2 className="mt-1 text-2xl font-black text-foreground">
                  {selectedAccommodations.length}{" "}
                  {selectedAccommodations.length === 1 ? "opción seleccionada" : "opciones seleccionadas"}
                </h2>
                {start && end ? (
                  <p className="mt-2 text-sm text-muted-foreground">
                    {formatShortDate(start)} → {formatShortDate(end)} · {nights}{" "}
                    {nights === 1 ? "noche" : "noches"} · {guests}{" "}
                    {guests === 1 ? "huésped" : "huéspedes"}
                  </p>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => setSelectedIds(new Set())}
                className="self-start text-sm font-bold text-muted-foreground hover:text-foreground"
              >
                Limpiar selección
              </button>
            </div>

            <div className="mt-5 grid gap-3 lg:grid-cols-2">
              {selectedAccommodations.map((accommodation) => {
                const referencePrice = getAccommodationReferencePrice(accommodation);
                const estimate =
                  referencePrice !== null && nights > 0
                    ? referencePrice * nights
                    : null;

                return (
                  <div
                    key={accommodation.id}
                    className="rounded-2xl border border-border bg-muted/30 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-extrabold text-foreground">
                          {accommodation.name}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Valor de referencia
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleSelection(accommodation.id)}
                        className="text-xs font-bold text-muted-foreground hover:text-foreground"
                      >
                        Quitar
                      </button>
                    </div>

                    <p className="mt-3 text-xl font-black text-foreground">
                      {estimate !== null
                        ? formatPrice(estimate, accommodation.currencyCode)
                        : "Consultar precio"}
                    </p>
                    {estimate !== null ? (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Estimado por {nights} {nights === 1 ? "noche" : "noches"}. El anfitrión confirma el valor final.
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>

            {whatsappHref ? (
              <a
                href={whatsappHref}
                onClick={() => trackPortfolioEvent(portfolio.slug, "whatsapp_click")}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 text-sm font-extrabold text-white shadow-sm sm:w-auto"
              >
                <MessageCircle className="size-5" />
                Consultar selección por WhatsApp
              </a>
            ) : null}

            <p className="mt-3 text-xs leading-5 text-muted-foreground">
              Los importes son estimativos según el precio publicado. La disponibilidad y el precio final los confirma el anfitrión.
            </p>
          </div>
        </section>
      ) : null}

      <div className="border-t border-border/60 px-4 py-4 text-center text-[11px] text-muted-foreground">
        Información y disponibilidad gestionadas con <strong className="text-foreground">Descubre</strong>.
      </div>

      {whatsappHref ? (
        <a
          href={whatsappHref}
          onClick={() => trackPortfolioEvent(portfolio.slug, "whatsapp_click")}
          target="_blank"
          rel="noreferrer"
          className="fixed bottom-4 left-4 right-4 z-30 inline-flex min-h-13 items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 text-sm font-extrabold text-white shadow-xl sm:hidden"
        >
          <MessageCircle className="size-5" />
          {selectedAccommodations.length > 0
            ? `Consultar ${selectedAccommodations.length} ${selectedAccommodations.length === 1 ? "opción" : "opciones"}`
            : "Consultar por WhatsApp"}
        </a>
      ) : null}

      {calendarAccommodationId
        ? (() => {
            const accommodation = portfolio.accommodations.find(
              (item) => item.id === calendarAccommodationId,
            );
            if (!accommodation) return null;

            const cells = monthCells(accommodation, calendarMonth);

            return (
              <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/55 p-0 backdrop-blur-[2px] sm:items-center sm:p-4">
                <button
                  type="button"
                  aria-label="Cerrar calendario"
                  className="absolute inset-0"
                  onClick={() => setCalendarAccommodationId(null)}
                />
                <div className="relative box-border max-h-[94dvh] w-screen max-w-none overflow-x-hidden overflow-y-auto overscroll-contain rounded-t-[26px] border-x-0 border-b-0 border-t border-border bg-card px-3 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-3 shadow-2xl sm:max-h-[90vh] sm:w-full sm:max-w-lg sm:rounded-[30px] sm:border sm:p-6">
                  <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-muted sm:hidden" />

                  <div className="flex min-w-0 items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase tracking-[.12em] text-primary sm:text-xs sm:tracking-[.14em]">
                        Calendario
                      </p>
                      <h2 className="mt-1 break-words text-lg font-black leading-tight text-foreground sm:text-xl">
                        {accommodation.name}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCalendarAccommodationId(null)}
                      className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-foreground sm:h-auto sm:w-auto sm:px-3 sm:py-2"
                      aria-label="Cerrar calendario"
                    >
                      <X className="size-4 sm:hidden" />
                      <span className="hidden text-xs font-extrabold sm:inline">Cerrar</span>
                    </button>
                  </div>

                  <div className="mt-4 grid grid-cols-[36px_minmax(0,1fr)_36px] items-center gap-2 sm:mt-6 sm:grid-cols-[40px_minmax(0,1fr)_40px]">
                    <button
                      type="button"
                      onClick={() =>
                        setCalendarMonth(
                          new Date(
                            calendarMonth.getFullYear(),
                            calendarMonth.getMonth() - 1,
                            1,
                          ),
                        )
                      }
                      className="flex size-9 items-center justify-center rounded-xl border border-border bg-background sm:size-10"
                    >
                      <ChevronLeft className="size-4" />
                    </button>

                    <p className="truncate text-center text-sm font-black capitalize text-foreground sm:text-base">
                      {new Intl.DateTimeFormat("es-AR", {
                        month: "long",
                        year: "numeric",
                      }).format(calendarMonth)}
                    </p>

                    <button
                      type="button"
                      onClick={() =>
                        setCalendarMonth(
                          new Date(
                            calendarMonth.getFullYear(),
                            calendarMonth.getMonth() + 1,
                            1,
                          ),
                        )
                      }
                      className="flex size-9 items-center justify-center rounded-xl border border-border bg-background sm:size-10"
                    >
                      <ChevronRight className="size-4" />
                    </button>
                  </div>

                  <div className="mt-4 grid w-full grid-cols-7 gap-0.5 text-center text-[9px] font-extrabold text-muted-foreground min-[340px]:gap-1 min-[340px]:text-[10px] sm:mt-5 sm:text-[11px]">
                    {["D", "L", "M", "M", "J", "V", "S"].map((day, index) => (
                      <div key={`${day}-${index}`}>{day}</div>
                    ))}
                  </div>

                  <div className="mt-2 grid w-full grid-cols-7 gap-0.5 min-[340px]:gap-1">
                    {cells.map((cell, index) => (
                      <div
                        key={index}
                        className={[
                          "flex aspect-square min-w-0 items-center justify-center rounded-md text-[11px] font-bold min-[340px]:rounded-lg min-[340px]:text-xs sm:rounded-xl",
                          cell.day === null
                            ? ""
                            : cell.available
                              ? "bg-emerald-500/14 text-emerald-800 dark:text-emerald-200"
                              : "bg-muted/70 text-muted-foreground",
                        ].join(" ")}
                      >
                        {cell.day}
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-2 border-t border-border pt-3 text-[10px] font-semibold text-muted-foreground min-[340px]:grid-cols-2 min-[340px]:text-[11px] sm:mt-5 sm:flex sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-2 sm:pt-4 sm:text-xs">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-2.5 rounded-full bg-emerald-500/70" />
                      Disponible
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-2.5 rounded-full bg-muted-foreground/25" />
                      No disponible
                    </span>
                  </div>
                </div>
              </div>
            );
          })()
        : null}
    </main>
  );
}
