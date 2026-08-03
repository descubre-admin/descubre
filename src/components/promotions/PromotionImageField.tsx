"use client";

import Image from "next/image";
import {
  type ChangeEvent,
  useRef,
  useState,
} from "react";
import {
  ImagePlus,
  Trash2,
} from "lucide-react";

import {
  ALLOWED_ESTABLISHMENT_IMAGE_TYPES,
  MAX_ESTABLISHMENT_IMAGE_SIZE,
} from "@/constants/establishmentImages";

type SelectedImage = {
  name: string;
  size: number;
  previewUrl: string;
};

type PromotionImageFieldProps = {
  initialPreviewUrl?: string | null;
  onPreviewChange?: (
    previewUrl: string | null,
  ) => void;
};

function formatFileSize(size: number): string {
  const megabytes = size / (1024 * 1024);

  return `${megabytes.toFixed(2)} MB`;
}

function validateImage(
  file: File,
): string | null {
  const isAllowedType =
    ALLOWED_ESTABLISHMENT_IMAGE_TYPES.includes(
      file.type as
        (typeof ALLOWED_ESTABLISHMENT_IMAGE_TYPES)[number],
    );

  if (!isAllowedType) {
    return "La imagen debe ser JPG, PNG o WebP.";
  }

  if (file.size === 0) {
    return "El archivo seleccionado está vacío.";
  }

  if (
    file.size >
    MAX_ESTABLISHMENT_IMAGE_SIZE
  ) {
    return "La imagen no puede superar los 5 MB.";
  }

  return null;
}

export function PromotionImageField({
  initialPreviewUrl = null,
  onPreviewChange,
}: PromotionImageFieldProps) {
  const inputRef =
    useRef<HTMLInputElement>(null);

  const [
    selectedImage,
    setSelectedImage,
  ] = useState<SelectedImage | null>(
    null,
  );

  const [
    existingPreviewUrl,
    setExistingPreviewUrl,
  ] = useState<string | null>(
    initialPreviewUrl,
  );

  const [error, setError] =
    useState<string | null>(null);

  const activePreviewUrl =
    selectedImage?.previewUrl ??
    existingPreviewUrl;

  function clearImage(): void {
    setSelectedImage(null);
    setExistingPreviewUrl(null);
    setError(null);
    onPreviewChange?.(null);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function handleImageChange(
    event: ChangeEvent<HTMLInputElement>,
  ): void {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    const validationError =
      validateImage(file);

    if (validationError) {
      setSelectedImage(null);
      setError(validationError);
      event.target.value = "";
      return;
    }

    const reader =
      new FileReader();

    reader.onload = () => {
      if (
        typeof reader.result !==
        "string"
      ) {
        setError(
          "No pudimos preparar la vista previa de la imagen.",
        );
        return;
      }

      const nextSelectedImage: SelectedImage =
        {
          name: file.name,
          size: file.size,
          previewUrl:
            reader.result,
        };

      setExistingPreviewUrl(null);
      setSelectedImage(
        nextSelectedImage,
      );
      setError(null);

      onPreviewChange?.(
        nextSelectedImage.previewUrl,
      );
    };

    reader.onerror = () => {
      setSelectedImage(null);
      setError(
        "No pudimos leer la imagen seleccionada.",
      );
    };

    reader.readAsDataURL(file);
  }

  return (
    <section className="rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
          Imagen
        </p>

        <h2 className="mt-2 text-xl font-bold text-foreground">
          Agregá una imagen a la
          promoción
        </h2>

        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Es opcional. Si no seleccionás
          una imagen, usaremos la portada
          del comercio o alojamiento
          cuando esté disponible.
        </p>

        <p className="mt-2 text-xs text-muted-foreground">
          Formatos admitidos: JPG, PNG y
          WebP. Tamaño máximo: 5 MB.
        </p>
      </div>

      <input
        ref={inputRef}
        id="promotionImage"
        name="image"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleImageChange}
        className="sr-only"
      />

      {activePreviewUrl ? (
        <div className="mt-6 space-y-4">
          <div className="overflow-hidden rounded-2xl border border-border">
            <div className="relative aspect-[16/10] bg-muted">
              <Image
                src={activePreviewUrl}
                alt={
                  selectedImage
                    ? "Vista previa de la imagen seleccionada"
                    : "Imagen actual de la promoción"
                }
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 720px"
                className="object-cover"
              />

              <button
                type="button"
                onClick={clearImage}
                aria-label="Quitar imagen de la promoción"
                className="absolute right-3 top-3 inline-flex size-10 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow-sm transition hover:bg-white hover:text-red-600"
              >
                <Trash2
                  className="size-4"
                  aria-hidden
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 p-4">
              <div className="min-w-0">
                {selectedImage ? (
                  <>
                    <p className="truncate text-sm font-semibold text-foreground">
                      {
                        selectedImage.name
                      }
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatFileSize(
                        selectedImage.size,
                      )}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-semibold text-foreground">
                      Imagen actual de la
                      promoción
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                      Podés reemplazarla
                      seleccionando otra
                      imagen.
                    </p>
                  </>
                )}
              </div>

              <label
                htmlFor="promotionImage"
                className="shrink-0 cursor-pointer text-sm font-semibold text-primary transition hover:text-[#0D2B45]"
              >
                Cambiar
              </label>
            </div>
          </div>
        </div>
      ) : (
        <label
          htmlFor="promotionImage"
          className="mt-6 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-border px-6 py-10 text-center transition hover:border-primary hover:bg-background"
        >
          <span className="flex size-14 items-center justify-center rounded-2xl bg-secondary text-primary">
            <ImagePlus
              className="size-7"
              aria-hidden
            />
          </span>

          <span className="mt-4 text-sm font-bold text-foreground">
            Seleccionar imagen
          </span>

          <span className="mt-1 text-xs text-muted-foreground">
            Elegí una imagen desde tu
            dispositivo
          </span>
        </label>
      )}

      {error ? (
        <p
          role="alert"
          className="mt-4 text-sm font-semibold text-destructive"
        >
          {error}
        </p>
      ) : null}
    </section>
  );
}