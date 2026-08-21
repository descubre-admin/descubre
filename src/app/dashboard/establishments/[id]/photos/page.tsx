import Link from "next/link";
import {
  ArrowLeft,
  Images,
} from "lucide-react";
import {
  notFound,
  redirect,
} from "next/navigation";

import {
  uploadEstablishmentImage,
} from "@/actions/establishmentImageActions";
import { EstablishmentImageUpload } from "@/components/establishment/EstablishmentImageUpload";
import { SortableEstablishmentImageGrid } from "@/components/establishment/SortableEstablishmentImageGrid";
import { createClient } from "@/lib/supabase/server";
import { getEstablishmentImages } from "@/services/establishmentImageService";
import type { EstablishmentImage } from "@/types/establishmentImage";

type EstablishmentPhotosPageProps = {
  params: Promise<{
    id: string;
  }>;

  searchParams: Promise<{
    error?: string;
    message?: string;
  }>;
};

type EstablishmentRow = {
  id: string;
  name: string;
};

export default async function EstablishmentPhotosPage({
  params,
  searchParams,
}: EstablishmentPhotosPageProps) {
  const { id } = await params;

  const {
    error: pageError,
    message,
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
      name
    `)
    .eq("id", id)
    .single<EstablishmentRow>();

  if (error || !establishment) {
    notFound();
  }

  let images: EstablishmentImage[] = [];
  let imagesLoadError: string | null = null;

  try {
    images =
      await getEstablishmentImages(
        establishment.id,
      );
  } catch (imagesError) {
    console.error(
      "Could not load establishment images:",
      imagesError,
    );
    imagesLoadError =
      "No pudimos cargar las imágenes guardadas. Recargá la página antes de modificar las fotos.";
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href={`/dashboard/establishments/${establishment.id}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft
          aria-hidden="true"
          className="size-4"
        />

        Volver a la administración
      </Link>

      <div className="mt-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          Galería
        </p>

        <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
          Fotos de {establishment.name}
        </h1>

        <p className="mt-3 max-w-2xl text-muted-foreground">
          Cargá las imágenes que se mostrarán en la
          publicación, elegí una como portada y
          arrastralas para cambiar su orden.
        </p>
      </div>

      {pageError && (
        <div
          role="alert"
          className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          {pageError}
        </div>
      )}

      {message && (
        <div
          role="status"
          className="mt-8 rounded-xl border border-primary/25 bg-secondary p-4 text-sm text-primary"
        >
          {message}
        </div>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-[360px_1fr]">
        <aside>
          {imagesLoadError ? (
            <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm font-medium text-red-700">
              {imagesLoadError}
            </div>
          ) : (
            <EstablishmentImageUpload
              action={uploadEstablishmentImage}
              establishmentId={establishment.id}
              currentImageCount={images.length}
            />
          )}
        </aside>

        <div>
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-foreground">
                Imágenes cargadas
              </h2>

              <p className="mt-1 text-sm text-muted-foreground">
                {images.length === 1
                  ? "1 imagen"
                  : `${images.length} imágenes`}
              </p>
            </div>
          </div>

          {imagesLoadError ? (
            <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
              <h3 className="font-semibold text-red-800">No pudimos mostrar tus imágenes</h3>
              <p className="mt-2 text-sm text-red-700">
                Esto no significa que se hayan borrado. Recargá la página y volvé a intentar.
              </p>
            </div>
          ) : images.length === 0 ? (
            <div className="mt-6 flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed bg-background p-8 text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-white text-muted-foreground shadow-sm">
                <Images
                  aria-hidden="true"
                  className="size-6"
                />
              </div>

              <h3 className="mt-5 font-semibold text-foreground">
                Todavía no cargaste fotos
              </h3>

              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                La primera imagen que subas quedará
                seleccionada automáticamente como
                portada.
              </p>
            </div>
          ) : (
            <div className="mt-6">
              <SortableEstablishmentImageGrid
                establishmentId={
                  establishment.id
                }
                establishmentName={
                  establishment.name
                }
                initialImages={images}
              />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}