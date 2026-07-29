/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import {
  ArrowLeft,
  ImagePlus,
  Images,
  Star,
  Trash2,
} from "lucide-react";
import {
  notFound,
  redirect,
} from "next/navigation";
import {
  EstablishmentImageUpload,
} from "@/components/establishment/EstablishmentImageUpload";
import {
  deleteEstablishmentImage,
  setCoverImage,
  uploadEstablishmentImage,
} from "@/actions/establishmentImageActions";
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

  const supabase =
    await createClient();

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

  let images:EstablishmentImage[] = [];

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
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <Link
        href={`/dashboard/establishments/${establishment.id}`}
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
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
          Cargá las imágenes que se mostrarán en la publicación y elegí una como portada.
        </p>
      </div>

      {pageError && (
        <div className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {pageError}
        </div>
      )}

      {message && (
        <div className="mt-8 rounded-xl border border-primary/25 bg-secondary p-4 text-sm text-primary">
          {message}
        </div>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-[360px_1fr]">
        <aside>
          <EstablishmentImageUpload
            action={uploadEstablishmentImage}
            establishmentId={id}
          />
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

          {images.length === 0 ? (
            <div className="mt-6 flex min-h-72 flex-col items-center justify-center rounded-2xl border border-dashed bg-background p-8 text-center">
              <div className="flex size-14 items-center justify-center rounded-full bg-white text-muted-foreground shadow-sm">
                <Images className="size-6" />
              </div>

              <h3 className="mt-5 font-semibold text-foreground">
                Todavía no cargaste fotos
              </h3>

              <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                La primera imagen que subas quedará seleccionada automáticamente como portada.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {images.map((image) => (
                <article
                  key={image.id}
                  className="overflow-hidden rounded-2xl border bg-white shadow-sm"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                    <img
                      src={image.publicUrl}
                      alt={
                        image.altText ??
                        `Imagen de ${establishment.name}`
                      }
                      className="size-full object-cover"
                    />

                    {image.isCover && (
                      <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#0D2B45] px-3 py-1.5 text-xs font-semibold text-white shadow">
                        <Star className="size-3.5 fill-current" />
                        Portada
                      </span>
                    )}
                  </div>

                  <div className="p-4">
                    <p className="min-h-10 text-sm text-muted-foreground">
                      {image.altText ||
                        "Sin descripción"}
                    </p>

                    <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                      {!image.isCover && (
                        <form
                          action={
                            setCoverImage
                          }
                          className="flex-1"
                        >
                          <input
                            type="hidden"
                            name="establishmentId"
                            value={
                              establishment.id
                            }
                          />

                          <input
                            type="hidden"
                            name="imageId"
                            value={image.id}
                          />

                          <button
                            type="submit"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium text-foreground/80 transition hover:bg-background"
                          >
                            <Star className="size-4" />
                            Usar como portada
                          </button>
                        </form>
                      )}

                      <form
                        action={
                          deleteEstablishmentImage
                        }
                        className={
                          image.isCover
                            ? "w-full"
                            : ""
                        }
                      >
                        <input
                          type="hidden"
                          name="establishmentId"
                          value={
                            establishment.id
                          }
                        />

                        <input
                          type="hidden"
                          name="imageId"
                          value={image.id}
                        />

                        <button
                          type="submit"
                          className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700 transition hover:bg-red-50"
                        >
                          <Trash2 className="size-4" />
                          Eliminar
                        </button>
                      </form>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}