import Link from "next/link";
import {
  notFound,
  redirect,
} from "next/navigation";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Car,
  Check,
  CheckCircle2,
  CirclePause,
  ClipboardCheck,
  Image,
  Images,
  Pencil,
  PawPrint,
  Store,
  Users,
  Waves,
  X,
  XCircle,
  CalendarDays,
  Clock,
  Home,
} from "lucide-react";
import { DeleteEstablishmentDialog } from "@/components/establishment/DeleteEstablishmentDialog";
import {
  setEstablishmentPublicationStatusAction,
} from "@/actions/establishmentPublicationActions";
import { createClient } from "@/lib/supabase/server";
import { PublicationStatusButton } from "@/components/dashboard/PublicationStatusButton";
import { formatCurrency } from "@/utils/formatCurrency";
import { PromotionList } from "@/components/promotions/PromotionList";
import { getEstablishmentPromotions } from "@/services/promotionService";
import { SharePublicationActions } from "@/components/dashboard/SharePublicationActions";
type EstablishmentStatus =
  | "draft"
  | "pending_review"
  | "rejected"
  | "published"
  | "paused"
  | "suspended";

type EstablishmentPageProps = {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    message?: string;
    error?: string;
  }>;
};

type EstablishmentRow = {
  id: string;
  name: string;
  slug: string;
  status: EstablishmentStatus;
  short_description: string | null;
  description: string | null;
  address: string | null;
  whatsapp: string | null;
  accommodation_mode: "individual" | "complex";

  cities: {
    slug: string;
  };

  categories: {
    name: string;
    slug: string;
  };

  accommodations: {
    price_per_night:
      | string
      | number
      | null;
    capacity: number;
    bedrooms: number;
    bathrooms: number;
    minimum_nights: number;
    distance_to_beach_meters:
      | number
      | null;
    has_garage: boolean;
    allows_pets: boolean;
    is_available: boolean;
  } | null;
};

type EstablishmentImageRow = {
  id: string;
  is_cover: boolean;
};

type EstablishmentMembershipRow = {
  role: "owner" | "manager";
};

const statusLabels: Record<
  EstablishmentStatus,
  string
> = {
  draft: "Borrador",
  pending_review: "Pendiente de revisión",
  rejected: "Rechazado",
  published: "Publicado",
  paused: "Pausado",
  suspended: "Suspendido",
};

function getStatusDescription(
  status: EstablishmentStatus,
): string {
  switch (status) {
    case "draft":
      return "El establecimiento todavía no está visible públicamente.";

    case "published":
      return "El establecimiento está visible para los visitantes.";

    case "pending_review":
      return "El establecimiento está esperando una revisión.";

    case "rejected":
      return "El establecimiento necesita correcciones antes de publicarse.";

    case "paused":
      return "La publicación se encuentra pausada temporalmente.";

    case "suspended":
      return "La publicación fue suspendida.";

    default:
      return "Administrá el estado de tu publicación.";
  }
}

function getStatusClasses(
  status: EstablishmentStatus,
): string {
  switch (status) {
    case "published":
      return "border-primary/25 bg-secondary text-primary";

    case "draft":
      return "border-amber-200 bg-amber-50 text-amber-800";

    case "rejected":
    case "suspended":
      return "border-red-200 bg-red-50 text-red-800";

    case "pending_review":
      return "border-primary/25 bg-secondary text-primary";

    case "paused":
      return "border-border bg-background text-foreground/80";

    default:
      return "border-border bg-background text-foreground/80";
  }
}

export default async function EstablishmentPage({
  params,
  searchParams,
}: EstablishmentPageProps) {
  const { id } = await params;

  const {
    message,
    error: pageError,
  } = await searchParams;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const {
    data: establishment,
    error,
  } = await supabase
    .from("establishments")
    .select(`
      id,
      name,
      slug,
      status,
      short_description,
      description,
      address,
      whatsapp,
      accommodation_mode,
      cities!inner (
        slug
      ),
      categories!inner (
        name,
        slug
      ),
      accommodations (
        price_per_night,
        capacity,
        bedrooms,
        bathrooms,
        minimum_nights,
        distance_to_beach_meters,
        has_garage,
        allows_pets,
        is_available
      )
    `)
    .eq("id", id)
    .single<EstablishmentRow>();

  if (error || !establishment) {
    notFound();
  }

  const {
    data: membership,
    error: membershipError,
  } = await supabase
    .from("establishment_members")
    .select("role")
    .eq(
      "establishment_id",
      establishment.id,
    )
    .eq("user_id", user.id)
    .maybeSingle<EstablishmentMembershipRow>();

  if (membershipError) {
    throw new Error(
      `Could not load establishment membership: ${membershipError.message}`,
    );
  }

  if (!membership) {
    notFound();
  }

  const isOwner =
    membership.role === "owner";

  const {
    data: establishmentImages,
    error: imagesError,
  } = await supabase
    .from("establishment_images")
    .select("id, is_cover")
    .eq("establishment_id", establishment.id)
    .returns<EstablishmentImageRow[]>();

  if (imagesError) {
    throw new Error(
      `Could not load establishment images: ${imagesError.message}`,
    );
  }

  const accommodation =
    establishment.accommodations;

  const images = establishmentImages ?? [];

  const promotions = await getEstablishmentPromotions(
    establishment.id,
  );

  const { count: accommodationUnitCount, error: accommodationUnitCountError } =
    establishment.categories.slug === "accommodations" && establishment.accommodation_mode === "complex"
      ? await supabase
          .from("accommodation_units")
          .select("id", { count: "exact", head: true })
          .eq("establishment_id", establishment.id)
      : { count: null, error: null };

  if (accommodationUnitCountError) {
    throw new Error(`Could not count accommodation units: ${accommodationUnitCountError.message}`);
  }

  const hasRequiredBasicInformation = Boolean(
    establishment.name.trim(),
  );

  const hasPresentationInformation = Boolean(
    establishment.short_description?.trim() &&
      establishment.description?.trim(),
  );

  const hasContactInformation = Boolean(
    establishment.address?.trim() &&
      establishment.whatsapp?.trim(),
  );

  const hasAccommodationInformation =
    establishment.categories.slug !== "accommodations" ||
    (establishment.accommodation_mode === "complex"
      ? (accommodationUnitCount ?? 0) > 0
      : Boolean(
          accommodation &&
            accommodation.capacity > 0 &&
            accommodation.bedrooms >= 0 &&
            accommodation.bathrooms >= 0 &&
            accommodation.minimum_nights >= 1 &&
            (accommodation.price_per_night === null ||
              Number(accommodation.price_per_night) >= 0) &&
            (accommodation.distance_to_beach_meters === null ||
              accommodation.distance_to_beach_meters >= 0),
        ));

  const hasImages = images.length > 0;

  const hasCoverImage = images.some(
    (image) => image.is_cover,
  );

  const isAccommodation =
    establishment.categories.slug ===
    "accommodations";

  const isService =
    establishment.categories.slug ===
    "services";

const publicationChecklist = [
    {
      label: isAccommodation
        ? "Nombre del alojamiento"
        : isService
          ? "Nombre del servicio"
          : "Nombre del negocio",
      description: isAccommodation
        ? "El nombre del alojamiento es obligatorio para publicar."
        : isService
          ? "El nombre del servicio es obligatorio para publicar."
          : "El nombre del negocio es obligatorio para publicar.",
      completed: hasRequiredBasicInformation,
      icon: ClipboardCheck,
      actionHref: `/dashboard/establishments/${establishment.id}/edit`,
      actionLabel: "Agregar nombre",
    },

    ...(isAccommodation
      ? [
          {
            label: establishment.accommodation_mode === "complex"
              ? "Unidades del complejo"
              : "Información del alojamiento",
            description: establishment.accommodation_mode === "complex"
              ? `${accommodationUnitCount ?? 0} ${(accommodationUnitCount ?? 0) === 1 ? "unidad cargada" : "unidades cargadas"}.`
              : "Capacidad, dormitorios, baños y estadía mínima válidos.",
            completed:
              hasAccommodationInformation,
            icon: BedDouble,
            actionHref: establishment.accommodation_mode === "complex"
              ? `/dashboard/establishments/${establishment.id}/units`
              : `/dashboard/establishments/${establishment.id}/edit`,
            actionLabel: establishment.accommodation_mode === "complex"
              ? "Administrar unidades"
              : "Completar alojamiento",
          },
        ]
      : []),

    {
      label: "Galería de imágenes",
      description: hasImages
        ? `${images.length} ${
            images.length === 1
              ? "imagen cargada"
              : "imágenes cargadas"
          }.`
        : "Todavía no hay imágenes cargadas.",
      completed: hasImages,
      icon: Images,
      actionHref: `/dashboard/establishments/${establishment.id}/photos`,
      actionLabel: "Agregar imágenes",
    },

    {
      label: "Foto de portada",
      description:
        "La primera imagen de la galería será la portada de la publicación.",
      completed: hasCoverImage,
      icon: Image,
      actionHref: `/dashboard/establishments/${establishment.id}/photos`,
      actionLabel: "Ordenar imágenes",
    },
  ];

  const recommendedChecklist = [
    {
      label: "Descripción completa",
      completed: hasPresentationInformation,
      actionHref: `/dashboard/establishments/${establishment.id}/edit`,
    },
    {
      label: "Dirección y WhatsApp",
      completed: hasContactInformation,
      actionHref: `/dashboard/establishments/${establishment.id}/edit`,
    },
  ];

  const completedRequirementCount =
    publicationChecklist.filter(
      (item) => item.completed,
    ).length;

  const totalRequirementCount =
    publicationChecklist.length;

  const publicationProgress = Math.round(
    (completedRequirementCount /
      totalRequirementCount) *
      100,
  );

  const isReadyToPublish =
    completedRequirementCount ===
    totalRequirementCount;

  const canPublish =
    establishment.status === "draft";

  const canUnpublish =
    establishment.status === "published" ||
    establishment.status === "suspended";
  const isRestoringSuspended =
    establishment.status === "suspended";

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Volver al panel
      </Link>

      {message && (
        <div className="mt-8 flex items-start gap-3 rounded-xl border border-primary/25 bg-secondary p-4 text-sm text-primary">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" />

          <p>{message}</p>
        </div>
      )}

      {pageError && (
        <div className="mt-8 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <XCircle className="mt-0.5 size-5 shrink-0" />

          <p>{pageError}</p>
        </div>
      )}

      <div className="mt-8 rounded-2xl border bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
              Administración
            </p>

            <h1 className="mt-2 text-2xl font-bold text-foreground sm:text-3xl">
              {establishment.name}
            </h1>
          </div>

          <span
            className={`inline-flex w-fit items-center rounded-full border px-3 py-1 text-xs font-semibold ${getStatusClasses(
              establishment.status,
            )}`}
          >
            {statusLabels[
              establishment.status
            ]}
          </span>
        </div>

        <p className="mt-4 text-muted-foreground">
          {establishment.short_description ??
            "Todavía no agregaste una descripción corta."}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href={`/dashboard/establishments/${establishment.id}/photos`}
            className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium text-foreground/80 transition hover:bg-background"
          >
            <Images className="size-4" />
            Administrar fotos
          </Link>

          {isAccommodation && establishment.accommodation_mode === "complex" && (
            <Link
              href={`/dashboard/establishments/${establishment.id}/units`}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary/25 bg-secondary/45 px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-secondary"
            >
              <Home className="size-4" />
              Administrar unidades
            </Link>
          )}

          {establishment.categories.slug ===
            "accommodations" &&
            establishment.accommodation_mode !== "complex" &&
            accommodation && (
              <Link
                href={`/dashboard/establishments/${establishment.id}/calendar`}
                className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium text-foreground/80 transition hover:bg-background"
              >
                <CalendarDays className="size-4" />
                Administrar disponibilidad
              </Link>
            )}

          {!isAccommodation && (
            <Link
              href={`/dashboard/establishments/${establishment.id}/hours`}
              className="inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium text-foreground/80 transition hover:bg-background"
            >
              <Clock className="size-4" />
              Administrar horarios
            </Link>
          )}

          {establishment.categories.slug === "businesses" && (
            <Link
              href={`/dashboard/establishments/${establishment.id}/catalog`}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-primary/25 bg-secondary/45 px-4 py-2.5 text-sm font-semibold text-primary transition hover:bg-secondary"
            >
              <Store className="size-4" />
              Productos y servicios
            </Link>
          )}

          <Link
            href={`/dashboard/establishments/${establishment.id}/edit`}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#0D2B45] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#173C59]"
          >
            <Pencil className="size-4" />
            Editar información
          </Link>
        </div>

        <div className="mt-8 rounded-2xl border border-border bg-background/70 p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
                Preparación de la publicación
              </p>

              <h2 className="mt-2 text-xl font-bold text-foreground">
                {isReadyToPublish
                  ? "Todo listo para publicar"
                  : "Completá tu publicación"}
              </h2>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {completedRequirementCount} de{" "}
                {totalRequirementCount} requisitos
                completos.
              </p>
            </div>

            <div className="text-left sm:text-right">
              <p className="text-3xl font-bold tracking-tight text-foreground">
                {publicationProgress}%
              </p>

              <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                completado
              </p>
            </div>
          </div>

          <div
            className="mt-5 h-2.5 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-label="Preparación de la publicación"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={publicationProgress}
          >
            <div
              className={`h-full rounded-full transition-all ${
                isReadyToPublish
                  ? "bg-primary"
                  : "bg-primary"
              }`}
              style={{
                width: `${publicationProgress}%`,
              }}
            />
          </div>

          <div className="mt-6 grid gap-3">
            {publicationChecklist.map((item) => {
              const ItemIcon = item.icon;

              return (
                <div
                  key={item.label}
                  className="flex flex-col gap-4 rounded-xl border border-border bg-white p-4 sm:flex-row sm:items-center"
                >
                  <span
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                      item.completed
                        ? "bg-secondary text-primary"
                        : "bg-amber-100 text-amber-700"
                    }`}
                  >
                    {item.completed ? (
                      <Check
                        className="size-5"
                        aria-hidden
                      />
                    ) : (
                      <ItemIcon
                        className="size-5"
                        aria-hidden
                      />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-foreground">
                      {item.label}
                    </p>

                    <p className="mt-1 text-sm leading-5 text-muted-foreground">
                      {item.description}
                    </p>
                  </div>

                  {item.completed ? (
                    <span className="inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-primary">
                      <CheckCircle2
                        className="size-4"
                        aria-hidden
                      />
                      Completo
                    </span>
                  ) : (
                    <Link
                      href={item.actionHref}
                      className="inline-flex w-full items-center justify-center rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground/80 transition hover:border-border hover:bg-background sm:w-auto"
                    >
                      {item.actionLabel}
                    </Link>
                  )}
                </div>
              );
            })}
          </div>

          <div
            className={`mt-5 rounded-xl border p-4 ${
              isReadyToPublish
                ? "border-primary/25 bg-secondary text-primary"
                : "border-amber-200 bg-amber-50 text-amber-800"
            }`}
          >
            <div className="flex items-start gap-3">
              {isReadyToPublish ? (
                <CheckCircle2
                  className="mt-0.5 size-5 shrink-0"
                  aria-hidden
                />
              ) : (
                <CirclePause
                  className="mt-0.5 size-5 shrink-0"
                  aria-hidden
                />
              )}

              <div>
                <p className="font-semibold">
                  {isReadyToPublish
                    ? "La publicación está lista"
                    : "La publicación todavía está incompleta"}
                </p>

                <p className="mt-1 text-sm leading-6 opacity-80">
                  {isReadyToPublish
                    ? "Revisá que todo se vea correctamente y publicá el establecimiento."
                    : "Completá los requisitos pendientes antes de publicarla."}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-5 border-t border-border pt-5">
            <p className="text-sm font-semibold text-foreground">
              Recomendaciones para una mejor publicación
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              {recommendedChecklist.map((item) => (
                <Link
                  key={item.label}
                  href={item.actionHref}
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    item.completed
                      ? "border-primary/25 bg-secondary text-primary"
                      : "border-border bg-white text-muted-foreground hover:border-border"
                  }`}
                >
                  {item.completed ? (
                    <CheckCircle2 className="size-3.5" aria-hidden />
                  ) : (
                    <CirclePause className="size-3.5" aria-hidden />
                  )}
                  {item.label}
                </Link>
              ))}
            </div>

            <p className="mt-3 text-xs leading-5 text-muted-foreground">
              Estas recomendaciones no bloquean la publicación, pero ayudan a que los visitantes reciban información más clara.
            </p>
          </div>
        </div>

        <PromotionList
          establishmentId={establishment.id}
          promotions={promotions}
        />

        {establishment.status === "published" && (
          <SharePublicationActions
            publicPath={
              isAccommodation
                ? `/${establishment.cities.slug}/establishments/${establishment.slug}`
                : isService
                  ? `/${establishment.cities.slug}/services/${establishment.slug}`
                  : `/${establishment.cities.slug}/businesses/${establishment.slug}`
            }
            establishmentName={establishment.name}
          />
        )}

        <div
          className={`mt-8 rounded-xl border p-6 ${getStatusClasses(
            establishment.status,
          )}`}
        >
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold">
                Estado:{" "}
                {
                  statusLabels[
                    establishment.status
                  ]
                }
              </p>

              <p className="mt-2 text-sm opacity-80">
                {getStatusDescription(
                  establishment.status,
                )}
              </p>
            </div>

            {canPublish && (
              <form
                action={
                  setEstablishmentPublicationStatusAction
                }
              >
                <input
                  type="hidden"
                  name="establishmentId"
                  value={establishment.id}
                />

                <input
                  type="hidden"
                  name="targetStatus"
                  value="published"
                />

                <PublicationStatusButton
                  mode="publish"
                  disabled={!isReadyToPublish}
                />
              </form>
            )}

            {canUnpublish && (
              <form
                action={
                  setEstablishmentPublicationStatusAction
                }
              >
                <input
                  type="hidden"
                  name="establishmentId"
                  value={establishment.id}
                />

                <input
                  type="hidden"
                  name="targetStatus"
                  value="draft"
                />

                <PublicationStatusButton mode={isRestoringSuspended ? "restore" : "unpublish"} />
              </form>
            )}
          </div>

          {canPublish && (
            <p className="mt-4 border-t border-current/10 pt-4 text-xs opacity-80">
              {isReadyToPublish
                ? "El establecimiento cumple todos los requisitos y puede publicarse."
                : `Todavía faltan ${
                    totalRequirementCount -
                    completedRequirementCount
                  } ${
                    totalRequirementCount -
                      completedRequirementCount ===
                    1
                      ? "requisito"
                      : "requisitos"
                  } para poder publicarlo.`}
            </p>
          )}

          {canUnpublish && (
            <p className="mt-4 border-t border-current/10 pt-4 text-xs opacity-80">
              {isRestoringSuspended
                ? "Al volver a borrador podrás revisar la información y publicarla nuevamente cuando corresponda."
                : "Al despublicar, el establecimiento dejará de estar visible para los visitantes, pero conservarás toda su información."}
            </p>
          )}
        </div>

        {establishment.categories.slug ===
          "accommodations" &&
          accommodation && (
            <div className="mt-8 border-t pt-8">
              <div>
                <h2 className="text-xl font-semibold text-foreground">
                  Información del alojamiento
                </h2>

                <p className="mt-1 text-sm text-muted-foreground">
                  Estos datos aparecerán en la
                  publicación.
                </p>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-xl border p-4">
                  <p className="text-sm text-muted-foreground">
                    Precio por noche
                  </p>

                  <p className="mt-2 font-semibold text-foreground">
                    {accommodation.price_per_night !==
                    null
                      ? formatCurrency(
                          Number(
                            accommodation.price_per_night,
                          ),
                        )
                      : "Consultar"}
                  </p>
                </div>

                <div className="rounded-xl border p-4">
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Users className="size-4" />
                    Capacidad
                  </p>

                  <p className="mt-2 font-semibold text-foreground">
                    {accommodation.capacity}{" "}
                    personas
                  </p>
                </div>

                <div className="rounded-xl border p-4">
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <BedDouble className="size-4" />
                    Dormitorios
                  </p>

                  <p className="mt-2 font-semibold text-foreground">
                    {accommodation.bedrooms}
                  </p>
                </div>

                <div className="rounded-xl border p-4">
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Bath className="size-4" />
                    Baños
                  </p>

                  <p className="mt-2 font-semibold text-foreground">
                    {accommodation.bathrooms}
                  </p>
                </div>

                <div className="rounded-xl border p-4">
                  <p className="text-sm text-muted-foreground">
                    Estadía mínima
                  </p>

                  <p className="mt-2 font-semibold text-foreground">
                    {accommodation.minimum_nights} {accommodation.minimum_nights === 1 ? "noche" : "noches"}
                  </p>
                </div>

                <div className="rounded-xl border p-4">
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Waves className="size-4" />
                    Distancia a la playa
                  </p>

                  <p className="mt-2 font-semibold text-foreground">
                    {accommodation.distance_to_beach_meters !==
                    null
                      ? `${accommodation.distance_to_beach_meters} metros`
                      : "Sin especificar"}
                  </p>
                </div>

                <div className="rounded-xl border p-4">
                  <p className="text-sm text-muted-foreground">
                    Disponibilidad
                  </p>

                  <p className="mt-2 flex items-center gap-2 font-semibold text-foreground">
                    {accommodation.is_available ? (
                      <>
                        <Check className="size-4" />
                        Disponible
                      </>
                    ) : (
                      <>
                        <X className="size-4" />
                        No disponible
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="flex items-center justify-between rounded-xl border p-4">
                  <span className="flex items-center gap-2 text-sm font-medium text-foreground/80">
                    <Car className="size-4" />
                    Cochera
                  </span>

                  <span className="text-sm font-semibold text-foreground">
                    {accommodation.has_garage
                      ? "Sí"
                      : "No"}
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-xl border p-4">
                  <span className="flex items-center gap-2 text-sm font-medium text-foreground/80">
                    <PawPrint className="size-4" />
                    Mascotas
                  </span>

                  <span className="text-sm font-semibold text-foreground">
                    {accommodation.allows_pets
                      ? "Permitidas"
                      : "No permitidas"}
                  </span>
                </div>
              </div>
            </div>
          )}
        {isOwner ? (
          <section className="mt-8 rounded-2xl border border-red-200 bg-red-50/60 p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-2xl">
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-red-700">
                  Zona de peligro
                </p>

                <h2 className="mt-2 text-xl font-bold text-red-900">
                  Eliminar este comercio
                </h2>

                <p className="mt-2 text-sm leading-6 text-red-800/80">
                  Esta acción es permanente. Se eliminarán
                  el comercio, sus promociones, imágenes,
                  horarios, disponibilidad y toda la
                  información relacionada.
                </p>
              </div>

              <div className="shrink-0">
                <DeleteEstablishmentDialog
                  establishmentId={
                    establishment.id
                  }
                  establishmentName={
                    establishment.name
                  }
                />
              </div>
            </div>
          </section>
        ) : null}

      </div>
    </section>
  );
}