import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BarChart3,
  ExternalLink,
  Eye,
  EyeOff,
  Link2,
  MessageCircle,
  MousePointerClick,
  Share2,
  Sparkles
} from "lucide-react";

import {
  saveAccommodationPortfolioAction,
  savePortfolioItemSettingsAction,
} from "@/actions/accommodationPortfolioActions";
import { createClient } from "@/lib/supabase/server";
import {
  getAccommodationPortfolio,
  getPortfolioAnalytics,
  getPortfolioItemSettings,
} from "@/services/accommodationPortfolioService";
import { getManagedEstablishments } from "@/services/establishmentService";

export default async function PortfolioDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string; error?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const [portfolio, establishments, settings, analytics, params] =
    await Promise.all([
      getAccommodationPortfolio(user.id),
      getManagedEstablishments(user.id),
      getPortfolioItemSettings(user.id),
      getPortfolioAnalytics(user.id),
      searchParams,
    ]);

  const accommodations = establishments.filter(
    (item) => item.categorySlug === "accommodations",
  );

  if (!accommodations.length) {
    redirect("/dashboard?section=alojamientos");
  }

  type PortfolioItemSetting = (typeof settings)[number];
  const settingMap = new Map<string, PortfolioItemSetting>(
    settings.map((item) => [item.establishment_id, item]),
  );

  const ordered = [...accommodations].sort((first, second) => {
    const firstOrder = settingMap.get(first.id)?.display_order ?? 999999;
    const secondOrder = settingMap.get(second.id)?.display_order ?? 999999;
    return firstOrder - secondOrder;
  });

  const visibleCount = ordered.filter(
    (item) => settingMap.get(item.id)?.is_visible ?? true,
  ).length;

  const publicHref = portfolio ? `/p/${portfolio.slug}` : null;

  return (
    <section className="mx-auto max-w-7xl py-3 sm:py-4">
      <div className="rounded-[28px] border border-border bg-card p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-extrabold uppercase tracking-[.12em] text-primary">
              <Sparkles className="size-3.5" />
              Mi portafolio
            </div>
            <h1 className="mt-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
              Tu vidriera de alojamientos
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground sm:text-base">
              Compartí un solo enlace con tus propiedades, disponibilidad,
              calendarios y contacto.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            {publicHref ? (
              <Link
                target="_blank"
                href={publicHref}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-extrabold text-foreground"
              >
                <ExternalLink className="size-4" />
                Ver como cliente
              </Link>
            ) : null}
          </div>
        </div>

        {portfolio ? (
          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-primary/15 bg-primary/5 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[.1em] text-muted-foreground">
                Tu enlace para compartir
              </p>
              <p className="mt-1 truncate font-extrabold text-foreground">
                /p/{portfolio.slug}
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-bold">
              <span
                className={[
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5",
                  portfolio.is_public
                    ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                    : "bg-muted text-muted-foreground",
                ].join(" ")}
              >
                {portfolio.is_public ? (
                  <Eye className="size-3.5" />
                ) : (
                  <EyeOff className="size-3.5" />
                )}
                {portfolio.is_public ? "Público" : "Oculto"}
              </span>
              <span className="rounded-full bg-background px-2.5 py-1.5 text-muted-foreground">
                {visibleCount} visibles
              </span>
            </div>
          </div>
        ) : null}
      </div>

      {params.message ? (
        <p className="mt-5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm font-medium text-emerald-700 dark:text-emerald-200">
          {params.message}
        </p>
      ) : null}

      {params.error ? (
        <p className="mt-5 rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
          {params.error}
        </p>
      ) : null}

      <div className="mt-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[.12em] text-primary">
              Rendimiento
            </p>
            <h2 className="mt-1 text-xl font-black text-foreground">
              Últimos 30 días
            </h2>
          </div>
          <BarChart3 className="size-5 text-muted-foreground" />
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Vistas",
              value: analytics.views,
              icon: Eye,
              hint: "personas que abrieron el portafolio",
            },
            {
              label: "Propiedades",
              value: analytics.propertyClicks,
              icon: MousePointerClick,
              hint: "clics para ver alojamientos",
            },
            {
              label: "WhatsApp",
              value: analytics.whatsappClicks,
              icon: MessageCircle,
              hint: "intenciones de consulta",
            },
            {
              label: "Compartidos",
              value: analytics.shares,
              icon: Share2,
              hint: "veces que copiaron el enlace",
            },
          ].map(({ label, value, icon: Icon, hint }) => (
            <div
              key={label}
              className="rounded-2xl border border-border bg-card p-5 shadow-sm"
            >
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-4.5" />
              </div>
              <p className="mt-4 text-3xl font-black tracking-tight text-foreground">
                {value}
              </p>
              <p className="mt-1 font-bold text-foreground">{label}</p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {hint}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-7 grid gap-6 xl:grid-cols-[.72fr_1.28fr]">
        <form
          action={saveAccommodationPortfolioAction}
          className="h-fit rounded-[26px] border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Link2 className="size-4.5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-foreground">
                Apariencia pública
              </h2>
              <p className="mt-1 text-sm leading-5 text-muted-foreground">
                Estos datos son los que va a ver la persona que reciba tu link.
              </p>
            </div>
          </div>

          <label className="mt-6 block text-sm font-bold text-foreground">
            Nombre del portafolio
            <input
              required
              name="title"
              defaultValue={portfolio?.title ?? "Mis alojamientos"}
              className="mt-2 min-h-11 w-full rounded-xl border border-border bg-background px-3 text-foreground outline-none focus:border-primary"
            />
          </label>

          <label className="mt-4 block text-sm font-bold text-foreground">
            Enlace
            <div className="mt-2 flex min-h-11 items-center rounded-xl border border-border bg-background focus-within:border-primary">
              <span className="pl-3 text-sm font-semibold text-muted-foreground">
                /p/
              </span>
              <input
                required
                name="slug"
                defaultValue={portfolio?.slug ?? "mis-alojamientos"}
                className="min-w-0 flex-1 bg-transparent px-1 py-3 text-sm font-bold text-foreground outline-none"
              />
            </div>
          </label>

          <label className="mt-4 block text-sm font-bold text-foreground">
            Descripción
            <textarea
              name="description"
              defaultValue={portfolio?.description ?? ""}
              rows={4}
              placeholder="Contá brevemente qué tipo de alojamientos ofrecés."
              className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-3 text-foreground outline-none focus:border-primary"
            />
          </label>

          <label className="mt-4 block text-sm font-bold text-foreground">
            WhatsApp de consultas
            <input
              name="whatsapp"
              defaultValue={portfolio?.whatsapp ?? ""}
              placeholder="Ej. 549341..."
              className="mt-2 min-h-11 w-full rounded-xl border border-border bg-background px-3 text-foreground outline-none focus:border-primary"
            />
          </label>

          <label className="mt-5 flex items-start gap-3 rounded-xl border border-border bg-muted/30 p-3.5">
            <input
              type="checkbox"
              name="isPublic"
              defaultChecked={portfolio?.is_public ?? true}
              className="mt-0.5 size-4"
            />
            <span>
              <span className="block text-sm font-extrabold text-foreground">
                Portafolio público
              </span>
              <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                Si lo desactivás, el link deja de mostrarse hasta que vuelvas a
                habilitarlo.
              </span>
            </span>
          </label>

          <button className="mt-6 min-h-12 w-full rounded-xl bg-primary px-5 text-sm font-extrabold text-primary-foreground shadow-sm">
            Guardar apariencia
          </button>
        </form>

        <form
          action={savePortfolioItemSettingsAction}
          className="rounded-[26px] border border-border bg-card p-5 shadow-sm sm:p-6"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[.12em] text-primary">
                Contenido
              </p>
              <h2 className="mt-1 text-xl font-black text-foreground">
                Propiedades del portafolio
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                Ocultar acá no despublica la propiedad de Descubre.
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-muted px-3 py-1.5 text-xs font-bold text-muted-foreground">
              {ordered.length} propiedades
            </span>
          </div>

          <div className="mt-5 space-y-3">
            {ordered.map((accommodation, index) => {
              const setting = settingMap.get(accommodation.id);
              const visible = setting?.is_visible ?? true;
              return (
                <div
                  key={accommodation.id}
                  className="rounded-2xl border border-border bg-background/50 p-4 transition"
                >
                  <input
                    type="hidden"
                    name="establishmentId"
                    value={accommodation.id}
                  />

                  <div className="flex items-start gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-sm font-black text-primary shadow-sm ring-1 ring-border">
                      {index + 1}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-extrabold text-foreground">
                          {accommodation.name}
                        </p>
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {accommodation.status === "published"
                          ? "Publicada en Descubre"
                          : "Todavía no está publicada"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-card px-3 py-2.5">
                      <span className="inline-flex items-center gap-2 text-sm font-bold text-foreground">
                        {visible ? (
                          <Eye className="size-4 text-primary" />
                        ) : (
                          <EyeOff className="size-4 text-muted-foreground" />
                        )}
                        Mostrar en portafolio
                      </span>
                      <input
                        type="checkbox"
                        name={`visible:${accommodation.id}`}
                        defaultChecked={visible}
                        className="size-4"
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 rounded-xl border border-border bg-muted/30 p-3 text-xs leading-5 text-muted-foreground">
            La numeración muestra el orden actual de las propiedades dentro del portafolio.
          </div>

          <button className="mt-5 min-h-12 w-full rounded-xl border border-primary bg-background px-5 text-sm font-extrabold text-primary transition hover:bg-primary/5">
            Guardar propiedades
          </button>
        </form>
      </div>
    </section>
  );
}
