"use client";

import {
  BedDouble,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Car,
  Check,
  ChevronDown,
  Minus,
  PawPrint,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { ActiveAccommodationFilters } from "@/components/accommodation/ActiveAccommodationFilters";

export type AccommodationFilterValues = {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  babies: number;
  pets: number;
  minimumBedrooms: number;
  minimumPrice: string;
  maximumPrice: string;
  hasGarage: boolean;
  allowsPets: boolean;
  amenitySlugs: string[];
};

type AccommodationFiltersProps = {
  values: AccommodationFilterValues;
  query: string;
  activeFilterCount: number;
  previewResultCount: number;
  onQueryChange: (query: string) => void;
  onChange: (values: AccommodationFilterValues) => void;
  onClear: () => void;
  onSearch: () => void;
};

export const initialAccommodationFilters: AccommodationFilterValues = {
  checkIn: "",
  checkOut: "",
  adults: 0,
  children: 0,
  babies: 0,
  pets: 0,
  minimumBedrooms: 0,
  minimumPrice: "",
  maximumPrice: "",
  hasGarage: false,
  allowsPets: false,
  amenitySlugs: [],
};

const AVAILABLE_AMENITIES = [
  { name: "WiFi", slug: "wifi" },
  { name: "Aire acondicionado", slug: "aire-acondicionado" },
  { name: "Parrilla", slug: "parrilla" },
  { name: "Pileta", slug: "pileta" },
  { name: "Vista al mar", slug: "vista-al-mar" },
  { name: "Cocina equipada", slug: "cocina-equipada" },
];

export function AccommodationFilters({
  values,
  query,
  activeFilterCount,
  previewResultCount,
  onQueryChange,
  onChange,
  onClear,
  onSearch,
}: AccommodationFiltersProps) {
  const [openPanel, setOpenPanel] = useState<"guests" | "price" | null>(null);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
  const [mobileView, setMobileView] = useState<"search" | "dates" | "guests" | "price" | null>(null);

  useEffect(() => {
    function handleMobileFilterEvent(event: Event): void {
      const customEvent = event as CustomEvent<{ view?: "search" | "filters" }>;

      if (customEvent.detail?.view === "filters") {
        setOpenPanel(null);
        setMobileView(null);
        setShowMoreFilters(true);
        return;
      }

      setOpenPanel(null);
      setShowMoreFilters(false);
      setMobileView("search");
    }

    window.addEventListener("descubre:accommodation-filter", handleMobileFilterEvent);
    return () => window.removeEventListener("descubre:accommodation-filter", handleMobileFilterEvent);
  }, []);

  useEffect(() => {
    const isOpen = mobileView !== null || showMoreFilters;
    window.dispatchEvent(
      new CustomEvent("descubre:accommodation-overlay-state", {
        detail: { open: isOpen },
      }),
    );

    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
      window.dispatchEvent(
        new CustomEvent("descubre:accommodation-overlay-state", {
          detail: { open: false },
        }),
      );
    };
  }, [mobileView, showMoreFilters]);

  function updateFilter<Key extends keyof AccommodationFilterValues>(
    key: Key,
    value: AccommodationFilterValues[Key],
  ): void {
    onChange({
      ...values,
      [key]: value,
    });
  }

  function toggleAmenity(amenitySlug: string): void {
    const nextAmenities = values.amenitySlugs.includes(amenitySlug)
      ? values.amenitySlugs.filter((slug) => slug !== amenitySlug)
      : [...values.amenitySlugs, amenitySlug];

    updateFilter("amenitySlugs", nextAmenities);
  }

  function applySearch(): void {
    onSearch();
    setOpenPanel(null);
    setShowMoreFilters(false);
    setMobileView(null);

    requestAnimationFrame(() => {
      document.getElementById("accommodation-results")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }

  const totalGuests = values.adults + values.children;
  const guestParts = [
    totalGuests > 0 ? `${totalGuests} ${totalGuests === 1 ? "huésped" : "huéspedes"}` : "",
    values.babies > 0 ? `${values.babies} ${values.babies === 1 ? "bebé" : "bebés"}` : "",
    values.pets > 0 ? `${values.pets} ${values.pets === 1 ? "mascota" : "mascotas"}` : "",
  ].filter(Boolean);
  const guestSummary = guestParts.length > 0 ? guestParts.join(", ") : "¿Cuántos?";

  const priceSummary =
    values.minimumPrice !== "" && values.maximumPrice !== ""
      ? `${formatPrice(values.minimumPrice)} – ${formatPrice(values.maximumPrice)}`
      : values.minimumPrice !== ""
        ? `Desde ${formatPrice(values.minimumPrice)}`
        : values.maximumPrice !== ""
          ? `Hasta ${formatPrice(values.maximumPrice)}`
          : "Cualquier precio";

  return (
    <section aria-label="Buscar y filtrar alojamientos" className="relative z-20">
      {/* Mobile controls live in the navbar. These open compact bottom sheets. */}
      {mobileView && (
        <div
          className="accommodation-overlay-in fixed inset-0 z-[200] flex items-start bg-black/40 pt-2 lg:hidden"
          role="presentation"
          onClick={() => setMobileView(null)}
        >
          <section
            className="accommodation-sheet-in flex h-[calc(100dvh-0.5rem)] w-full flex-col overflow-hidden rounded-t-[28px] bg-white"
            role="dialog"
            aria-modal="true"
            onClick={(event) => event.stopPropagation()}
          >
          <div className="grid min-h-[58px] grid-cols-[40px_1fr_40px] items-center border-b border-border px-4">
            {mobileView === "search" ? (
              <div className="size-10" aria-hidden />
            ) : (
              <button
                type="button"
                onClick={() => setMobileView("search")}
                aria-label="Volver"
                className="flex size-10 items-center justify-center rounded-full transition active:bg-muted"
              >
                <ChevronDown aria-hidden className="size-5 rotate-90" />
              </button>
            )}

            <h2 className="text-center text-base font-extrabold text-foreground">
              {mobileView === "dates" ? "Fechas" : mobileView === "guests" ? "Huéspedes" : mobileView === "price" ? "Precio" : "Buscar alojamiento"}
            </h2>

            <button
              type="button"
              onClick={() => setMobileView(null)}
              aria-label="Cerrar búsqueda"
              className="flex size-10 items-center justify-center rounded-full transition active:bg-muted"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-5">
            {mobileView === "search" && (
              <div className="mx-auto max-w-lg space-y-4">
                <button
                  type="button"
                  onClick={() => setMobileView("dates")}
                  className="flex min-h-[82px] w-full items-center gap-4 rounded-3xl border border-border bg-white px-5 text-left shadow-sm active:scale-[0.99]"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><CalendarDays aria-hidden className="size-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-extrabold text-foreground">Fechas</span>
                    <span className="mt-1 block truncate text-sm text-muted-foreground">{formatDateRange(values.checkIn, values.checkOut)}</span>
                  </span>
                  <ChevronDown aria-hidden className="size-5 -rotate-90 text-muted-foreground" />
                </button>

                <button
                  type="button"
                  onClick={() => setMobileView("guests")}
                  className="flex min-h-[82px] w-full items-center gap-4 rounded-3xl border border-border bg-white px-5 text-left shadow-sm active:scale-[0.99]"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Users aria-hidden className="size-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-extrabold text-foreground">Huéspedes</span>
                    <span className="mt-1 block truncate text-sm text-muted-foreground">{guestSummary}</span>
                  </span>
                  <ChevronDown aria-hidden className="size-5 -rotate-90 text-muted-foreground" />
                </button>

                <button
                  type="button"
                  onClick={() => setMobileView("price")}
                  className="flex min-h-[82px] w-full items-center gap-4 rounded-3xl border border-border bg-white px-5 text-left shadow-sm active:scale-[0.99]"
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Tag aria-hidden className="size-5" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-extrabold text-foreground">Precio</span>
                    <span className="mt-1 block truncate text-sm text-muted-foreground">{priceSummary}</span>
                  </span>
                  <ChevronDown aria-hidden className="size-5 -rotate-90 text-muted-foreground" />
                </button>

              </div>
            )}

            {mobileView === "dates" && (
              <div className="mx-auto w-full max-w-lg">
                <DateRangeCalendar
                  checkIn={values.checkIn}
                  checkOut={values.checkOut}
                  onChange={(checkIn, checkOut) => onChange({ ...values, checkIn, checkOut })}
                />
              </div>
            )}

            {mobileView === "guests" && (
              <div className="mx-auto max-w-lg divide-y divide-border">
                <GuestRow title="Adultos" description="13 años o más" value={values.adults} onDecrease={() => updateFilter("adults", Math.max(0, values.adults - 1))} onIncrease={() => updateFilter("adults", values.adults + 1)} />
                <GuestRow title="Niños" description="De 2 a 12 años" value={values.children} onDecrease={() => updateFilter("children", Math.max(0, values.children - 1))} onIncrease={() => updateFilter("children", values.children + 1)} />
                <GuestRow title="Bebés" description="Menores de 2 años" value={values.babies} onDecrease={() => updateFilter("babies", Math.max(0, values.babies - 1))} onIncrease={() => updateFilter("babies", values.babies + 1)} />
                <GuestRow title="Mascotas" description="¿Viajás con mascotas?" value={values.pets} onDecrease={() => updateFilter("pets", Math.max(0, values.pets - 1))} onIncrease={() => updateFilter("pets", values.pets + 1)} />
              </div>
            )}

            {mobileView === "price" && (
              <div className="mx-auto w-full max-w-lg">
                <h3 className="text-xl font-extrabold text-foreground">Precio por noche</h3>
                <p className="mt-1 text-sm text-muted-foreground">Deslizá los extremos para elegir tu rango.</p>
                <div className="mt-7">
                  <PriceRange
                    minimumPrice={values.minimumPrice}
                    maximumPrice={values.maximumPrice}
                    onMinimumChange={(value) => updateFilter("minimumPrice", value)}
                    onMaximumChange={(value) => updateFilter("maximumPrice", value)}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-border bg-white px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-3">
            <div className="mx-auto flex max-w-lg items-center gap-3">
              {(activeFilterCount > 0 || query !== "") && (
                <button type="button" onClick={() => { onClear(); onQueryChange(""); }} className="min-h-12 px-2 text-sm font-bold text-foreground underline underline-offset-4">
                  Limpiar
                </button>
              )}
              <button type="button" onClick={applySearch} className="ml-auto inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-primary px-6 text-sm font-extrabold text-primary-foreground">
                <Search aria-hidden className="size-4" />
                Buscar
              </button>
            </div>
          </div>
          </section>
        </div>
      )}

      {/* Desktop/tablet large: full Airbnb-style filter bar. */}
      <div className="hidden lg:block">
        <div className="rounded-[28px] border border-border/70 bg-white p-2 shadow-sm">
          <div className="flex items-stretch">
            <div className="relative flex min-h-[68px] min-w-0 flex-1 items-center rounded-[22px] px-5 transition hover:bg-muted/40">
              <Search aria-hidden className="mr-3 size-5 shrink-0 text-primary" />
              <div className="min-w-0 flex-1">
                <label htmlFor="accommodation-search" className="block text-xs font-extrabold text-foreground">Buscar alojamiento</label>
                <input id="accommodation-search" type="search" value={query} onChange={(event) => onQueryChange(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); applySearch(); } }} placeholder="Nombre o descripción" className="mt-0.5 w-full bg-transparent text-sm font-semibold text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground" />
              </div>
              {query !== "" && (
                <button type="button" onClick={() => onQueryChange("")} aria-label="Limpiar búsqueda" className="ml-2 flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"><X aria-hidden className="size-4" /></button>
              )}
            </div>
            <Divider />
            <FilterPopover open={openPanel === "guests"} onToggle={() => setOpenPanel((current) => (current === "guests" ? null : "guests"))} icon={<Users aria-hidden className="size-5" />} label="Huéspedes" summary={guestSummary}>
              <div className="divide-y divide-border">
                <GuestRow title="Adultos" description="13 años o más" value={values.adults} onDecrease={() => updateFilter("adults", Math.max(0, values.adults - 1))} onIncrease={() => updateFilter("adults", values.adults + 1)} />
                <GuestRow title="Niños" description="De 2 a 12 años" value={values.children} onDecrease={() => updateFilter("children", Math.max(0, values.children - 1))} onIncrease={() => updateFilter("children", values.children + 1)} />
                <GuestRow title="Bebés" description="Menores de 2 años" value={values.babies} onDecrease={() => updateFilter("babies", Math.max(0, values.babies - 1))} onIncrease={() => updateFilter("babies", values.babies + 1)} />
                <GuestRow title="Mascotas" description="¿Viajás con mascotas?" value={values.pets} onDecrease={() => updateFilter("pets", Math.max(0, values.pets - 1))} onIncrease={() => updateFilter("pets", values.pets + 1)} />
              </div>
            </FilterPopover>
            <Divider />
            <FilterPopover open={openPanel === "price"} onToggle={() => setOpenPanel((current) => (current === "price" ? null : "price"))} icon={<Tag aria-hidden className="size-5" />} label="Precio" summary={priceSummary}>
              <p className="text-sm font-bold text-foreground">Precio por noche</p>
              <p className="mt-1 text-xs text-muted-foreground">Deslizá los extremos para elegir tu rango.</p>
              <div className="mt-5">
                <PriceRange
                  minimumPrice={values.minimumPrice}
                  maximumPrice={values.maximumPrice}
                  onMinimumChange={(value) => updateFilter("minimumPrice", value)}
                  onMaximumChange={(value) => updateFilter("maximumPrice", value)}
                />
              </div>
            </FilterPopover>
            <Divider />
            <button type="button" onClick={() => { setOpenPanel(null); setShowMoreFilters(true); }} className="relative flex min-h-[68px] min-w-[170px] items-center gap-3 rounded-[22px] px-5 text-left transition hover:bg-muted/40">
              <SlidersHorizontal aria-hidden className="size-5 shrink-0 text-primary" />
              <span className="min-w-0"><span className="block text-xs font-extrabold text-foreground">Más filtros</span><span className="mt-0.5 block truncate text-sm text-muted-foreground">Dormitorios y servicios</span></span>
              {activeFilterCount > 0 && <span className="ml-auto flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-extrabold text-primary-foreground">{activeFilterCount}</span>}
            </button>
            <button type="button" onClick={applySearch} className="ml-2 inline-flex items-center justify-center gap-2 rounded-[20px] bg-primary px-6 text-sm font-extrabold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus:outline-none focus:ring-4 focus:ring-primary/20"><Search aria-hidden className="size-4" /><span className="hidden xl:inline">Buscar</span></button>
          </div>
        </div>
        {activeFilterCount > 0 && (
          <div className="mt-3"><ActiveAccommodationFilters values={values} onChange={onChange} onClear={onClear} /></div>
        )}
      </div>

      {showMoreFilters && (
        <div
          className="accommodation-overlay-in fixed inset-0 z-[200] flex items-start justify-center bg-black/40 pt-2 sm:items-center sm:p-4 sm:backdrop-blur-[2px]"
          role="presentation"
          onClick={() => setShowMoreFilters(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="more-filters-title"
            onClick={(event) => event.stopPropagation()}
            className="accommodation-sheet-in flex h-[calc(100dvh-0.5rem)] w-full flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:h-auto sm:max-h-[88vh] sm:max-w-2xl sm:rounded-[28px]"
          >
            <div className="sticky top-0 z-10 grid grid-cols-[40px_1fr_40px] items-center border-b border-border bg-white px-5 py-4 sm:px-6">
              <div className="size-10" aria-hidden />

              <h2 id="more-filters-title" className="text-center font-extrabold text-foreground">
                <span className="sm:hidden">Filtros</span>
                <span className="hidden sm:inline">Más filtros</span>
              </h2>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  setShowMoreFilters(false);
                }}
                aria-label="Cerrar filtros"
                className="flex size-10 items-center justify-center rounded-full transition hover:bg-muted"
              >
                <X aria-hidden className="size-5" />
              </button>
            </div>

            <div className="flex-1 space-y-8 overflow-y-auto px-5 py-6 sm:px-7">
              <div>
                <h3 className="text-lg font-extrabold text-foreground">Dormitorios</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Elegí la cantidad mínima que necesitás.
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {[0, 1, 2, 3, 4].map((bedrooms) => {
                    const active = values.minimumBedrooms === bedrooms;
                    return (
                      <button
                        key={bedrooms}
                        type="button"
                        onClick={() => updateFilter("minimumBedrooms", bedrooms)}
                        className={[
                          "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-bold transition",
                          active
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-border bg-white text-foreground hover:border-primary/40 hover:bg-muted/40",
                        ].join(" ")}
                      >
                        <BedDouble aria-hidden className="size-4" />
                        {bedrooms === 0 ? "Cualquiera" : `${bedrooms}+`}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="border-t border-border pt-7">
                <h3 className="text-lg font-extrabold text-foreground">Características</h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <LargeToggle
                    label="Cochera"
                    icon={<Car aria-hidden className="size-5" />}
                    active={values.hasGarage}
                    onClick={() => updateFilter("hasGarage", !values.hasGarage)}
                  />
                  <LargeToggle
                    label="Acepta mascotas"
                    icon={<PawPrint aria-hidden className="size-5" />}
                    active={values.allowsPets}
                    onClick={() => updateFilter("allowsPets", !values.allowsPets)}
                  />
                </div>
              </div>

              <div className="border-t border-border pt-7">
                <h3 className="text-lg font-extrabold text-foreground">Amenities</h3>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {AVAILABLE_AMENITIES.map((amenity) => {
                    const active = values.amenitySlugs.includes(amenity.slug);
                    return (
                      <LargeToggle
                        key={amenity.slug}
                        label={amenity.name}
                        icon={<Sparkles aria-hidden className="size-5" />}
                        active={active}
                        onClick={() => toggleAmenity(amenity.slug)}
                      />
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 flex items-center justify-between gap-4 border-t border-border bg-white px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-4 sm:px-7 sm:pb-4">
              <button
                type="button"
                onClick={onClear}
                className="min-h-11 px-2 text-sm font-bold text-foreground underline decoration-1 underline-offset-4 disabled:cursor-default disabled:text-muted-foreground"
                disabled={activeFilterCount === 0}
              >
                <span className="sm:hidden">Borrar todo</span>
                <span className="hidden sm:inline">Limpiar filtros</span>
              </button>
              <button
                type="button"
                onClick={applySearch}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-extrabold text-primary-foreground transition hover:bg-primary/90"
              >
                <Search aria-hidden className="size-4 sm:hidden" />
                <span className="sm:hidden">
                  {previewResultCount === 1 ? "Mostrar 1 alojamiento" : `Mostrar ${previewResultCount} alojamientos`}
                </span>
                <span className="hidden sm:inline">Mostrar resultados</span>
              </button>
            </div>
          </section>
        </div>
      )}
      <style jsx>{`
        .accommodation-overlay-in {
          animation: accommodationOverlayIn 180ms ease-out both;
        }

        .accommodation-sheet-in {
          animation: accommodationSheetIn 260ms cubic-bezier(0.22, 1, 0.36, 1) both;
          transform-origin: bottom center;
        }

        @keyframes accommodationOverlayIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes accommodationSheetIn {
          from {
            opacity: 0;
            transform: translateY(28px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .accommodation-overlay-in,
          .accommodation-sheet-in {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}

function formatDateRange(checkIn: string, checkOut: string): string {
  if (!checkIn) return "Agregar fechas";
  const start = parseIsoDate(checkIn);
  if (!start) return "Agregar fechas";
  const startLabel = start.toLocaleDateString("es-AR", { day: "numeric", month: "short" });
  if (!checkOut) return `${startLabel} · Elegí salida`;
  const end = parseIsoDate(checkOut);
  if (!end) return startLabel;
  const endLabel = end.toLocaleDateString("es-AR", { day: "numeric", month: "short" });
  return `${startLabel} – ${endLabel}`;
}

function parseIsoDate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) ? null : date;
}

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

type DateRangeCalendarProps = {
  checkIn: string;
  checkOut: string;
  onChange: (checkIn: string, checkOut: string) => void;
};

function DateRangeCalendar({ checkIn, checkOut, onChange }: DateRangeCalendarProps) {
  const initialDate = parseIsoDate(checkIn) ?? new Date();
  const [visibleMonth, setVisibleMonth] = useState(() => new Date(initialDate.getFullYear(), initialDate.getMonth(), 1));
  const today = startOfDay(new Date());
  const start = parseIsoDate(checkIn);
  const end = parseIsoDate(checkOut);
  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstDay = new Date(year, month, 1);
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Array<Date | null> = [
    ...Array.from({ length: mondayOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => new Date(year, month, index + 1)),
  ];

  function chooseDate(date: Date): void {
    const iso = toIsoDate(date);
    if (!start || end || date.getTime() <= start.getTime()) {
      onChange(iso, "");
      return;
    }
    onChange(checkIn, iso);
  }

  const canGoPrevious = new Date(year, month, 1) > new Date(today.getFullYear(), today.getMonth(), 1);

  return (
    <div className="rounded-[28px] border border-border bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          disabled={!canGoPrevious}
          onClick={() => setVisibleMonth(new Date(year, month - 1, 1))}
          aria-label="Mes anterior"
          className="flex size-10 items-center justify-center rounded-full border border-border text-foreground transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-30"
        >
          <ChevronLeft aria-hidden className="size-5" />
        </button>
        <div className="text-center">
          <p className="text-base font-extrabold capitalize text-foreground">
            {visibleMonth.toLocaleDateString("es-AR", { month: "long", year: "numeric" })}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">Elegí entrada y salida</p>
        </div>
        <button
          type="button"
          onClick={() => setVisibleMonth(new Date(year, month + 1, 1))}
          aria-label="Mes siguiente"
          className="flex size-10 items-center justify-center rounded-full border border-border text-foreground transition hover:bg-muted"
        >
          <ChevronRight aria-hidden className="size-5" />
        </button>
      </div>

      <div className="mt-5 grid grid-cols-7 text-center text-[11px] font-bold uppercase tracking-wide text-muted-foreground">
        {['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map((day) => <div key={day} className="py-2">{day}</div>)}
      </div>
      <div className="grid grid-cols-7 gap-y-1">
        {cells.map((date, index) => {
          if (!date) return <div key={`empty-${index}`} className="aspect-square" />;
          const disabled = startOfDay(date) < today;
          const iso = toIsoDate(date);
          const isStart = checkIn === iso;
          const isEnd = checkOut === iso;
          const inRange = Boolean(start && end && date.getTime() > start.getTime() && date.getTime() < end.getTime());
          const isToday = toIsoDate(today) === iso;
          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              onClick={() => chooseDate(date)}
              aria-label={date.toLocaleDateString("es-AR", { day: "numeric", month: "long", year: "numeric" })}
              className={[
                "relative flex aspect-square items-center justify-center text-sm font-bold transition disabled:cursor-not-allowed disabled:text-muted-foreground/35",
                inRange ? "bg-primary/10 text-foreground" : "",
                isStart || isEnd ? "rounded-full bg-primary text-primary-foreground shadow-sm" : "rounded-full hover:bg-muted",
                isToday && !isStart && !isEnd ? "ring-1 ring-primary/50" : "",
              ].join(" ")}
            >
              {date.getDate()}
            </button>
          );
        })}
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border pt-4">
        <div className="rounded-2xl bg-muted/55 px-4 py-3">
          <span className="block text-[11px] font-extrabold uppercase tracking-wide text-muted-foreground">Entrada</span>
          <span className="mt-1 block text-sm font-extrabold text-foreground">{checkIn ? formatDateRange(checkIn, "").split(" ·")[0] : "Elegir"}</span>
        </div>
        <div className="rounded-2xl bg-muted/55 px-4 py-3">
          <span className="block text-[11px] font-extrabold uppercase tracking-wide text-muted-foreground">Salida</span>
          <span className="mt-1 block text-sm font-extrabold text-foreground">{checkOut ? formatDateRange(checkOut, "").split(" ·")[0] : "Elegir"}</span>
        </div>
      </div>
      {(checkIn || checkOut) && (
        <button type="button" onClick={() => onChange("", "")} className="mt-4 text-sm font-bold text-foreground underline underline-offset-4">
          Borrar fechas
        </button>
      )}
    </div>
  );
}

type DividerProps = Record<string, never>;

function Divider(_: DividerProps) {
  return <div className="mx-1 hidden w-px bg-border/70 lg:block" aria-hidden />;
}

type FilterPopoverProps = {
  open: boolean;
  onToggle: () => void;
  icon: ReactNode;
  label: string;
  summary: string;
  children: ReactNode;
};

function FilterPopover({
  open,
  onToggle,
  icon,
  label,
  summary,
  children,
}: FilterPopoverProps) {
  return (
    <div className="relative lg:min-w-[175px]">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex min-h-[68px] w-full items-center gap-3 rounded-[22px] px-4 text-left transition hover:bg-muted/40 lg:px-5"
      >
        <span className="shrink-0 text-primary">{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-extrabold text-foreground">{label}</span>
          <span className="mt-0.5 block truncate text-sm text-muted-foreground">
            {summary}
          </span>
        </span>
        <ChevronDown
          aria-hidden
          className={[
            "size-4 shrink-0 text-muted-foreground transition",
            open ? "rotate-180" : "",
          ].join(" ")}
        />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-40 mt-2 w-[min(320px,calc(100vw-2rem))] rounded-2xl border border-border bg-white p-5 shadow-xl">
          {children}
        </div>
      )}
    </div>
  );
}

type GuestRowProps = {
  title: string;
  description: string;
  value: number;
  onDecrease: () => void;
  onIncrease: () => void;
};

function GuestRow({ title, description, value, onDecrease, onIncrease }: GuestRowProps) {
  return (
    <div className="flex items-center justify-between gap-5 py-4 first:pt-0 last:pb-0">
      <div>
        <p className="font-bold text-foreground">{title}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
      </div>
      <Counter value={value} onDecrease={onDecrease} onIncrease={onIncrease} />
    </div>
  );
}

const PRICE_RANGE_MIN = 0;
const PRICE_RANGE_MAX = 500000;
const PRICE_RANGE_STEP = 5000;

type PriceRangeProps = {
  minimumPrice: string;
  maximumPrice: string;
  onMinimumChange: (value: string) => void;
  onMaximumChange: (value: string) => void;
};

function PriceRange({
  minimumPrice,
  maximumPrice,
  onMinimumChange,
  onMaximumChange,
}: PriceRangeProps) {
  const minimumValue = clampPrice(minimumPrice === "" ? PRICE_RANGE_MIN : Number(minimumPrice));
  const maximumValue = clampPrice(maximumPrice === "" ? PRICE_RANGE_MAX : Number(maximumPrice));
  const safeMinimum = Math.min(minimumValue, maximumValue - PRICE_RANGE_STEP);
  const safeMaximum = Math.max(maximumValue, safeMinimum + PRICE_RANGE_STEP);
  const left = ((safeMinimum - PRICE_RANGE_MIN) / (PRICE_RANGE_MAX - PRICE_RANGE_MIN)) * 100;
  const right = 100 - ((safeMaximum - PRICE_RANGE_MIN) / (PRICE_RANGE_MAX - PRICE_RANGE_MIN)) * 100;

  function changeMinimum(value: number): void {
    const next = Math.min(value, safeMaximum - PRICE_RANGE_STEP);
    onMinimumChange(next <= PRICE_RANGE_MIN ? "" : String(next));
  }

  function changeMaximum(value: number): void {
    const next = Math.max(value, safeMinimum + PRICE_RANGE_STEP);
    onMaximumChange(next >= PRICE_RANGE_MAX ? "" : String(next));
  }

  return (
    <div>
      <div className="relative h-9">
        <div className="absolute left-0 right-0 top-4 h-1 rounded-full bg-muted" />
        <div
          className="absolute top-4 h-1 rounded-full bg-primary"
          style={{ left: `${left}%`, right: `${right}%` }}
        />
        <input
          aria-label="Precio mínimo"
          type="range"
          min={PRICE_RANGE_MIN}
          max={PRICE_RANGE_MAX}
          step={PRICE_RANGE_STEP}
          value={safeMinimum}
          onChange={(event) => changeMinimum(Number(event.target.value))}
          className="pointer-events-none absolute inset-x-0 top-1 h-8 w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-white [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:mt-1 [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-md"
        />
        <input
          aria-label="Precio máximo"
          type="range"
          min={PRICE_RANGE_MIN}
          max={PRICE_RANGE_MAX}
          step={PRICE_RANGE_STEP}
          value={safeMaximum}
          onChange={(event) => changeMaximum(Number(event.target.value))}
          className="pointer-events-none absolute inset-x-0 top-1 h-8 w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:cursor-grab [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-primary [&::-moz-range-thumb]:bg-white [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:mt-1 [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:cursor-grab [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:shadow-md"
        />
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-border px-4 py-3">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Mínimo</p>
          <p className="mt-1 text-sm font-extrabold text-foreground">{minimumPrice === "" ? "$ 0" : formatPrice(minimumPrice)}</p>
        </div>
        <div className="rounded-2xl border border-border px-4 py-3">
          <p className="text-[11px] font-bold uppercase tracking-wide text-muted-foreground">Máximo</p>
          <p className="mt-1 text-sm font-extrabold text-foreground">{maximumPrice === "" ? "Sin límite" : formatPrice(maximumPrice)}</p>
        </div>
      </div>
    </div>
  );
}

function clampPrice(value: number): number {
  if (!Number.isFinite(value)) return PRICE_RANGE_MIN;
  return Math.min(PRICE_RANGE_MAX, Math.max(PRICE_RANGE_MIN, value));
}

type CounterProps = {
  value: number;
  onDecrease: () => void;
  onIncrease: () => void;
};

function Counter({ value, onDecrease, onIncrease }: CounterProps) {
  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={onDecrease}
        disabled={value === 0}
        aria-label="Disminuir huéspedes"
        className="flex size-9 items-center justify-center rounded-full border border-border text-foreground transition hover:border-primary disabled:cursor-not-allowed disabled:opacity-35"
      >
        <Minus aria-hidden className="size-4" />
      </button>
      <span className="w-5 text-center font-extrabold text-foreground">{value}</span>
      <button
        type="button"
        onClick={onIncrease}
        aria-label="Aumentar huéspedes"
        className="flex size-9 items-center justify-center rounded-full border border-border text-foreground transition hover:border-primary"
      >
        <Plus aria-hidden className="size-4" />
      </button>
    </div>
  );
}

type LargeToggleProps = {
  label: string;
  icon: ReactNode;
  active: boolean;
  onClick: () => void;
};

function LargeToggle({ label, icon, active, onClick }: LargeToggleProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={[
        "flex min-h-14 items-center gap-3 rounded-2xl border px-4 text-left text-sm font-bold transition",
        active
          ? "border-primary bg-secondary text-primary"
          : "border-border bg-white text-foreground hover:border-primary/40 hover:bg-muted/40",
      ].join(" ")}
    >
      <span className="shrink-0">{icon}</span>
      <span className="flex-1">{label}</span>
      {active && <Check aria-hidden className="size-4" />}
    </button>
  );
}

function formatPrice(value: string): string {
  const numberValue = Number(value);

  if (!Number.isFinite(numberValue)) {
    return value;
  }

  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(numberValue);
}
