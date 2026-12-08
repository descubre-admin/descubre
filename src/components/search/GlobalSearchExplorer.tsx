"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BedDouble, BriefcaseBusiness, ImageIcon, MapPin, Search, Sparkles, Wrench } from "lucide-react";

type Item = {
  id: string;
  name: string;
  subtitle: string | null;
  href: string;
  imageUrl: string | null;
  meta: string | null;
  badge: string | null;
  rubrics: { id: string; name: string; slug: string }[];
};

type Props = {
  localityName?: string;
  initialQuery?: string;
  accommodations: Item[];
  businesses: Item[];
  services: Item[];
  promotions: Item[];
};

const groups = [
  { key: "accommodations", title: "Alojamientos", Icon: BedDouble },
  { key: "businesses", title: "Comercios", Icon: BriefcaseBusiness },
  { key: "services", title: "Servicios", Icon: Wrench },
  { key: "promotions", title: "Promociones", Icon: Sparkles },
] as const;

function normalize(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function normalizeSearchQuery(value: string) {
  const normalized = normalize(value);
  const alphanumericCharacters = normalized.replace(/\s/g, "");

  return alphanumericCharacters.length >= 2 ? normalized : "";
}

export function GlobalSearchExplorer(props: Props) {
  const [query, setQuery] = useState(props.initialQuery ?? "");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const q = normalizeSearchQuery(query);

  const sections = useMemo(
    () => groups.map((group) => ({
      ...group,
      items: props[group.key].filter((item) => {
        if (!q) return true;

        const rubricText = item.rubrics
          .map((rubric) => `${rubric.name} ${rubric.slug}`)
          .join(" ");

        return normalize(
          `${item.name} ${item.subtitle ?? ""} ${item.meta ?? ""} ${item.badge ?? ""} ${rubricText}`,
        ).includes(q);
      }),
    })),
    [q, props],
  );

  const suggestions = useMemo(() => {
    if (!q) return [];

    const rubricSuggestions = new Map<
      string,
      { type: "rubric"; label: string; helper: string }
    >();

    for (const group of groups) {
      for (const item of props[group.key]) {
        for (const rubric of item.rubrics) {
          const normalizedRubric = normalize(`${rubric.name} ${rubric.slug}`);

          if (!normalizedRubric.includes(q)) continue;

          const key = normalize(rubric.name);

          if (!rubricSuggestions.has(key)) {
            rubricSuggestions.set(key, {
              type: "rubric",
              label: rubric.name,
              helper: group.title,
            });
          }
        }
      }
    }

    const rubricResults = [...rubricSuggestions.values()]
      .sort((first, second) => {
        const firstStarts = normalize(first.label).startsWith(q) ? 0 : 1;
        const secondStarts = normalize(second.label).startsWith(q) ? 0 : 1;

        return firstStarts - secondStarts ||
          first.label.localeCompare(second.label, "es");
      })
      .slice(0, 4);

    const itemResults = groups
      .flatMap((group) =>
        props[group.key]
          .filter((item) => normalize(item.name).includes(q))
          .map((item) => ({
            type: "item" as const,
            label: item.name,
            helper: group.title,
            href: item.href,
          })),
      )
      .sort((first, second) => {
        const firstStarts = normalize(first.label).startsWith(q) ? 0 : 1;
        const secondStarts = normalize(second.label).startsWith(q) ? 0 : 1;

        return firstStarts - secondStarts ||
          first.label.localeCompare(second.label, "es");
      })
      .slice(0, 3);

    return [...rubricResults, ...itemResults].slice(0, 6);
  }, [q, props]);

  const total = sections.reduce((count, section) => count + section.items.length, 0);

  return (
    <main className="min-h-[calc(100dvh-150px)] bg-[#f7fafb] pb-28 dark:bg-background xl:pb-12">
      <section className="border-b border-[#0D2B45]/8 bg-white dark:border-border dark:bg-card">
        <div className="mx-auto max-w-7xl px-4 pb-6 pt-7 sm:px-6 sm:pb-8 sm:pt-10 lg:px-8">
          <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#168E8A]">Descubre {props.localityName ?? "Reta"}</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-[#13283f] dark:text-foreground sm:text-4xl">¿Qué querés encontrar?</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 dark:text-muted-foreground">Buscá alojamientos, comercios, servicios y promociones en un solo lugar.</p>

          <div
            className="relative mt-5 max-w-2xl"
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) {
                setShowSuggestions(false);
              }
            }}
          >
            <div className="relative">
              <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-slate-400" aria-hidden />
              <input
                autoFocus
                type="search"
                value={query}
                onFocus={() => setShowSuggestions(true)}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setShowSuggestions(true);
                }}
                placeholder="Ej: panadería, cabaña, electricista..."
                autoComplete="off"
                role="combobox"
                aria-autocomplete="list"
                aria-haspopup="listbox"
                aria-expanded={showSuggestions && suggestions.length > 0}
                aria-controls="global-search-suggestions"
                className="min-h-14 w-full rounded-2xl border border-[#0D2B45]/10 bg-[#f8fafb] py-4 pl-14 pr-5 text-base font-medium text-[#13283f] outline-none transition placeholder:text-slate-400 focus:border-[#168E8A]/40 focus:ring-4 focus:ring-[#168E8A]/10 dark:border-border dark:bg-background dark:text-foreground"
              />
            </div>

            {showSuggestions && suggestions.length > 0 ? (
              <div
                id="global-search-suggestions"
                role="listbox"
                className="absolute inset-x-0 top-[calc(100%+0.5rem)] z-30 overflow-hidden rounded-2xl border border-[#0D2B45]/10 bg-white p-2 shadow-xl dark:border-border dark:bg-card"
              >
                {suggestions.map((suggestion) =>
                  suggestion.type === "rubric" ? (
                    <button
                      key={`rubric-${suggestion.helper}-${suggestion.label}`}
                      type="button"
                      role="option"
                      aria-selected={false}
                      onClick={() => {
                        setQuery(suggestion.label);
                        setShowSuggestions(false);
                      }}
                      className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left transition hover:bg-[#2CB7B2]/8 focus:bg-[#2CB7B2]/8 focus:outline-none"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-[#13283f] dark:text-foreground">
                          {suggestion.label}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          Rubro · {suggestion.helper}
                        </span>
                      </span>
                      <Search className="size-4 shrink-0 text-[#168E8A]" aria-hidden />
                    </button>
                  ) : (
                    <Link
                      key={`item-${suggestion.href}`}
                      href={suggestion.href}
                      role="option"
                      aria-selected={false}
                      className="flex min-h-12 items-center justify-between gap-3 rounded-xl px-3 py-2 transition hover:bg-[#2CB7B2]/8 focus:bg-[#2CB7B2]/8 focus:outline-none"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-[#13283f] dark:text-foreground">
                          {suggestion.label}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {suggestion.helper}
                        </span>
                      </span>
                      <MapPin className="size-4 shrink-0 text-[#168E8A]" aria-hidden />
                    </Link>
                  ),
                )}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
        {total === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-white px-6 py-16 text-center dark:bg-card">
            <Search className="mx-auto size-8 text-[#168E8A]" />
            <h2 className="mt-4 text-xl font-black text-foreground">No encontramos resultados</h2>
            <p className="mt-2 text-sm text-muted-foreground">Probá con otra palabra o categoría.</p>
          </div>
        ) : (
          <div className="space-y-9 sm:space-y-12">
            {sections.map(({ key, title, Icon, items }) => items.length > 0 && (
              <section key={key}>
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-9 items-center justify-center rounded-xl bg-[#2CB7B2]/12 text-[#168E8A]"><Icon className="size-4.5" /></span>
                    <div>
                      <h2 className="text-xl font-black tracking-tight text-[#13283f] dark:text-foreground">{title}</h2>
                      <p className="text-xs font-semibold text-muted-foreground">{items.length} {items.length === 1 ? "resultado" : "resultados"}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
                  {items.map((item) => (
                    <Link key={item.id} href={item.href} className="group overflow-hidden rounded-2xl border border-[#0D2B45]/8 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg dark:border-border dark:bg-card">
                      <div className="relative aspect-[4/3] overflow-hidden bg-slate-100 dark:bg-muted">
                        {item.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={item.imageUrl} alt={item.name} className="size-full object-cover transition duration-300 group-hover:scale-[1.03]" />
                        ) : (
                          <div className="flex size-full items-center justify-center"><ImageIcon className="size-8 text-slate-300" /></div>
                        )}
                        {item.badge && <span className="absolute left-2 top-2 max-w-[85%] truncate rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-extrabold text-[#168E8A] shadow-sm backdrop-blur dark:bg-card/95">{item.badge}</span>}
                      </div>
                      <div className="p-3 sm:p-4">
                        <h3 className="line-clamp-2 text-sm font-extrabold leading-5 text-[#13283f] dark:text-foreground sm:text-base">{item.name}</h3>
                        {item.rubrics.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {item.rubrics.slice(0, 3).map((rubric) => (
                              <span
                                key={rubric.id}
                                className="rounded-full bg-[#2CB7B2]/10 px-2 py-0.5 text-[10px] font-bold text-[#168E8A]"
                              >
                                {rubric.name}
                              </span>
                            ))}
                          </div>
                        )}
                        {item.meta && <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-muted-foreground"><MapPin className="size-3.5 shrink-0 text-[#168E8A]" /><span className="line-clamp-1">{item.meta}</span></div>}
                        {item.subtitle && <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500 dark:text-muted-foreground sm:text-sm">{item.subtitle}</p>}
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
