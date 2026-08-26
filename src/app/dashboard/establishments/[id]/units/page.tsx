import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  Bath,
  BedDouble,
  Camera,
  CalendarDays,
  Home,
  PawPrint,
  Trash2,
  Users,
} from "lucide-react";

import { deleteAccommodationUnit } from "@/actions/accommodationUnitActions";
import { AccommodationUnitForm } from "@/components/dashboard/AccommodationUnitForm";
import { ESTABLISHMENT_IMAGE_BUCKET } from "@/constants/establishmentImages";
import { createClient } from "@/lib/supabase/server";
import { ACCOMMODATION_UNIT_TYPE_LABELS, type AccommodationUnitType } from "@/types/accommodationUnit";
import { formatCurrency } from "@/utils/formatCurrency";
import { getActiveAmenitiesService } from "@/services/amenityService";

type Props = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ message?: string }>;
};

type UnitImageRow = {
  id: string;
  storage_path: string;
  alt_text: string | null;
  display_order: number;
  is_cover: boolean;
};

type UnitRow = {
  id: string;
  name: string;
  unit_type: AccommodationUnitType;
  description: string | null;
  price_per_night: number | null;
  currency_code: string;
  capacity: number;
  bedrooms: number;
  bathrooms: number;
  minimum_nights: number;
  has_garage: boolean;
  allows_pets: boolean;
  is_available: boolean;
  display_order: number;
  accommodation_unit_images: UnitImageRow[];
};

export default async function AccommodationUnitsPage({ params, searchParams }: Props) {
  const { id } = await params;
  const query = searchParams ? await searchParams : undefined;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("establishment_members")
    .select(`role, establishments!inner ( id, name, accommodation_mode, categories!inner ( slug ) )`)
    .eq("establishment_id", id)
    .eq("user_id", user.id)
    .maybeSingle<{
      role: "owner" | "manager";
      establishments: { id: string; name: string; accommodation_mode: string; categories: { slug: string } };
    }>();

  if (!membership || membership.establishments.categories.slug !== "accommodations" || membership.establishments.accommodation_mode !== "complex") notFound();

  const amenities = await getActiveAmenitiesService(supabase);

  const { data: units, error } = await supabase
    .from("accommodation_units")
    .select(`
      id,name,unit_type,description,price_per_night,currency_code,capacity,bedrooms,bathrooms,minimum_nights,has_garage,allows_pets,is_available,display_order,
      accommodation_unit_images ( id, storage_path, alt_text, display_order, is_cover )
    `)
    .eq("establishment_id", id)
    .order("display_order")
    .returns<UnitRow[]>();

  if (error) throw new Error(`Could not load accommodation units: ${error.message}`);

  const unitCards = (units ?? []).map((unit) => {
    const orderedImages = [...(unit.accommodation_unit_images ?? [])].sort((a, b) => {
      if (a.is_cover !== b.is_cover) return a.is_cover ? -1 : 1;
      return a.display_order - b.display_order;
    });
    const cover = orderedImages[0];
    const coverUrl = cover
      ? supabase.storage.from(ESTABLISHMENT_IMAGE_BUCKET).getPublicUrl(cover.storage_path).data.publicUrl
      : null;
    return { ...unit, imageCount: orderedImages.length, coverUrl };
  });

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href={`/dashboard/establishments/${id}`} className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" /> Volver al complejo
      </Link>

      <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Complejo</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Unidades de {membership.establishments.name}</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">Cada unidad tiene su propia capacidad, precio, condiciones y galería de fotos.</p>
        </div>
        <div className="rounded-2xl border bg-white px-4 py-3 text-sm font-semibold">{unitCards.length} {unitCards.length === 1 ? "unidad" : "unidades"}</div>
      </div>

      {query?.message && (
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">{query.message}</div>
      )}

      <div className="mt-8">
        <AccommodationUnitForm establishmentId={id} amenities={amenities} />
      </div>

      <div className="mt-10 border-t pt-8">
        <div className="mb-5">
          <h2 className="text-xl font-bold">Unidades cargadas</h2>
          <p className="mt-1 text-sm text-muted-foreground">Así queda organizado el inventario del complejo.</p>
        </div>

        {unitCards.length === 0 ? (
          <div className="rounded-3xl border border-dashed bg-white p-10 text-center">
            <Home className="mx-auto size-10 text-primary" />
            <h3 className="mt-4 text-xl font-bold">Todavía no hay unidades</h3>
            <p className="mt-2 text-sm text-muted-foreground">Completá el formulario de arriba para agregar la primera.</p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {unitCards.map((unit) => (
              <article key={unit.id} className="overflow-hidden rounded-3xl border bg-white shadow-sm">
                <div className="relative h-52 bg-muted">
                  {unit.coverUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={unit.coverUrl} alt={unit.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center text-muted-foreground">
                      <Camera className="size-8" />
                      <span className="mt-2 text-sm font-semibold">Sin fotos todavía</span>
                    </div>
                  )}
                  <span className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold shadow-sm ${unit.is_available ? "bg-white text-emerald-700" : "bg-slate-900/80 text-white"}`}>
                    {unit.is_available ? "Disponible" : "No disponible"}
                  </span>
                  {unit.imageCount > 0 && <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1 text-xs font-bold text-white"><Camera className="size-3.5" /> {unit.imageCount}</span>}
                </div>

                <div className="p-5">
                  <p className="text-xs font-bold uppercase tracking-wide text-primary">{ACCOMMODATION_UNIT_TYPE_LABELS[unit.unit_type]}</p>
                  <h3 className="mt-1 text-xl font-bold">{unit.name}</h3>
                  {unit.description && <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{unit.description}</p>}

                  <div className="mt-4 flex flex-wrap gap-2 text-sm">
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-muted px-3 py-2"><Users className="size-4" /> {unit.capacity}</span>
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-muted px-3 py-2"><BedDouble className="size-4" /> {unit.bedrooms}</span>
                    <span className="inline-flex items-center gap-1.5 rounded-xl bg-muted px-3 py-2"><Bath className="size-4" /> {unit.bathrooms}</span>
                    {unit.allows_pets && <span className="inline-flex items-center gap-1.5 rounded-xl bg-muted px-3 py-2"><PawPrint className="size-4" /> Mascotas</span>}
                  </div>

                  <div className="mt-5 flex items-end justify-between gap-4 border-t pt-4">
                    <div>
                      <p className="text-xs text-muted-foreground">Precio por noche</p>
                      <p className="mt-1 font-bold">{unit.price_per_night === null ? "Consultar" : formatCurrency(unit.price_per_night, unit.currency_code)}</p>
                      <p className="mt-1 text-xs text-muted-foreground">Mínimo {unit.minimum_nights} {unit.minimum_nights === 1 ? "noche" : "noches"}</p>
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                      <Link href={`/dashboard/establishments/${id}/units/${unit.id}/calendar`} className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold hover:bg-muted">
                        <CalendarDays className="size-4" /> Calendario
                      </Link>
                      <form action={deleteAccommodationUnit}>
                        <input type="hidden" name="establishmentId" value={id} />
                        <input type="hidden" name="unitId" value={unit.id} />
                        <button className="inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50" type="submit">
                          <Trash2 className="size-4" /> Eliminar
                        </button>
                      </form>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
