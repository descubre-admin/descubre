"use client";

import Image from "next/image";
import {
  type ChangeEvent,
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  ImagePlus,
  LoaderCircle,
  Upload,
  X,
} from "lucide-react";
import { useFormStatus } from "react-dom";

import {
  ALLOWED_ESTABLISHMENT_IMAGE_TYPES,
  MAX_ESTABLISHMENT_IMAGE_SIZE,
} from "@/constants/establishmentImages";

type PromotionImageUploadProps = {
  action: (
    formData: FormData,
  ) => void | Promise<void>;
  promotionId: string;
  establishmentId: string;
  currentImageUrl?: string | null;
  currentImageAlt?: string | null;
};

type SelectedImage = {
  file: File;
  previewUrl: string;
};

function formatFileSize(
  size: number,
): string {
  const megabytes =
    size / (1024 * 1024);

  return `${megabytes.toFixed(2)} MB`;
}

function UploadButton({
  disabled,
  hasCurrentImage,
}: {
  disabled: boolean;
  hasCurrentImage: boolean;
}) {
  const { pending } =
    useFormStatus();

  return (
    <button
      type="submit"
      disabled={
        disabled || pending
      }
      aria-disabled={
        disabled || pending
      }
      className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {pending ? (
        <LoaderCircle
          aria-hidden
          className="size-4 animate-spin"
        />
      ) : (
        <Upload
          aria-hidden
          className="size-4"
        />
      )}

      {pending
        ? "Guardando imagen..."
        : hasCurrentImage
          ? "Reemplazar imagen"
          : "Subir imagen"}
    </button>
  );
}

export function PromotionImageUpload({
  action,
  promotionId,
  establishmentId,
  currentImageUrl = null,
  currentImageAlt = null,
}: PromotionImageUploadProps) {
  const inputRef =
    useRef<HTMLInputElement>(
      null,
    );

  const selectedImageRef =
    useRef<SelectedImage | null>(
      null,
    );

  const [
    selectedImage,
    setSelectedImage,
  ] =
    useState<SelectedImage | null>(
      null,
    );

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    selectedImageRef.current =
      selectedImage;
  }, [selectedImage]);

  useEffect(() => {
    return () => {
      if (
        selectedImageRef.current
      ) {
        URL.revokeObjectURL(
          selectedImageRef.current
            .previewUrl,
        );
      }
    };
  }, []);

  function validateFile(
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

    if (
      file.size >
      MAX_ESTABLISHMENT_IMAGE_SIZE
    ) {
      return "La imagen no puede superar los 5 MB.";
    }

    if (file.size === 0) {
      return "El archivo seleccionado está vacío.";
    }

    return null;
  }

  function clearSelection() {
    if (selectedImage) {
      URL.revokeObjectURL(
        selectedImage.previewUrl,
      );
    }

    setSelectedImage(null);
    setError(null);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  async function handleFileChange(
    event:
      ChangeEvent<HTMLInputElement>,
  ) {
    const file =
      event.target.files?.[0];

    if (!file) {
      clearSelection();
      return;
    }

    const validationError =
      validateFile(file);

    if (validationError) {
      setError(validationError);
      event.target.value = "";
      return;
    }

    let preparedFile = file;

    try {
      preparedFile =
        await optimizePromotionImage(
          file,
        );
    } catch (optimizationError) {
      console.error(
        "No se pudo optimizar la imagen:",
        optimizationError,
      );
    }

    const dataTransfer =
      new DataTransfer();
    dataTransfer.items.add(
      preparedFile,
    );
    event.target.files =
      dataTransfer.files;

    if (selectedImage) {
      URL.revokeObjectURL(
        selectedImage.previewUrl,
      );
    }

    setSelectedImage({
      file: preparedFile,
      previewUrl:
        URL.createObjectURL(
          preparedFile,
        ),
    });

    setError(null);
  }

  function handleSubmit(
    event:
      FormEvent<HTMLFormElement>,
  ) {
    const file =
      inputRef.current
        ?.files?.[0];

    if (!selectedImage || !file) {
      event.preventDefault();

      setError(
        "Seleccioná una imagen antes de continuar.",
      );
    }
  }

  const previewUrl =
    selectedImage?.previewUrl ??
    currentImageUrl;

  const previewAlt =
    selectedImage
      ? `Vista previa de ${selectedImage.file.name}`
      : currentImageAlt ??
        "Imagen de la promoción";

  return (
    <form
      action={action}
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-border bg-white p-5 shadow-sm sm:p-6"
    >
      <input
        type="hidden"
        name="promotionId"
        value={promotionId}
      />

      <input
        type="hidden"
        name="establishmentId"
        value={establishmentId}
      />

      <div>
        <h2 className="text-lg font-bold text-foreground">
          Imagen de la promoción
        </h2>

        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Subí una imagen atractiva que
          represente el beneficio o
          producto promocionado.
        </p>

        <p className="mt-2 text-xs text-muted-foreground">
          Formatos admitidos: JPG, PNG y
          WebP. Tamaño máximo: 5 MB.
        </p>
      </div>

      <input
        ref={inputRef}
        id="promotion-image"
        type="file"
        name="image"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="sr-only"
      />

      {previewUrl ? (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-border">
            <div className="relative aspect-[4/3] bg-muted">
              <Image
                src={previewUrl}
                alt={previewAlt}
                fill
                sizes="(max-width: 640px) 100vw, 720px"
                unoptimized
                className="object-cover"
              />

              {selectedImage && (
                <button
                  type="button"
                  onClick={
                    clearSelection
                  }
                  aria-label="Quitar imagen seleccionada"
                  className="absolute right-3 top-3 inline-flex size-11 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm transition hover:bg-background"
                >
                  <X
                    className="size-4"
                    aria-hidden
                  />
                </button>
              )}
            </div>

            {selectedImage && (
              <div className="space-y-1 p-4">
                <p className="truncate text-sm font-semibold text-foreground">
                  {
                    selectedImage.file
                      .name
                  }
                </p>

                <p className="text-xs text-muted-foreground">
                  {formatFileSize(
                    selectedImage.file
                      .size,
                  )}
                </p>
              </div>
            )}
          </div>

          <label
            htmlFor="promotion-image"
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border px-4 text-sm font-semibold text-foreground transition hover:border-primary hover:bg-background"
          >
            <ImagePlus
              className="size-4"
              aria-hidden
            />

            {currentImageUrl
              ? "Seleccionar otra imagen"
              : "Cambiar selección"}
          </label>
        </div>
      ) : (
        <label
          htmlFor="promotion-image"
          className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-border p-10 text-center transition hover:border-primary hover:bg-background"
        >
          <ImagePlus
            className="mb-3 size-10 text-muted-foreground"
            aria-hidden
          />

          <span className="text-sm font-semibold text-foreground">
            Seleccionar imagen
          </span>

          <span className="mt-1 text-xs text-muted-foreground">
            Elegí una imagen desde tu
            dispositivo
          </span>
        </label>
      )}

      {error && (
        <p
          role="alert"
          className="text-sm font-semibold text-destructive"
        >
          {error}
        </p>
      )}

      <UploadButton
        disabled={!selectedImage}
        hasCurrentImage={Boolean(
          currentImageUrl,
        )}
      />
    </form>
  );
}

const MAX_PROMOTION_IMAGE_DIMENSION = 1600;
const PROMOTION_IMAGE_QUALITY = 0.82;

async function optimizePromotionImage(
  file: File,
): Promise<File> {
  const bitmap =
    await createImageBitmap(file);

  const scale = Math.min(
    1,
    MAX_PROMOTION_IMAGE_DIMENSION /
      Math.max(
        bitmap.width,
        bitmap.height,
      ),
  );

  const width = Math.max(
    1,
    Math.round(bitmap.width * scale),
  );
  const height = Math.max(
    1,
    Math.round(bitmap.height * scale),
  );

  const canvas =
    document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context =
    canvas.getContext("2d");

  if (!context) {
    bitmap.close();
    return file;
  }

  context.drawImage(
    bitmap,
    0,
    0,
    width,
    height,
  );
  bitmap.close();

  const blob = await new Promise<Blob | null>(
    (resolve) =>
      canvas.toBlob(
        resolve,
        "image/webp",
        PROMOTION_IMAGE_QUALITY,
      ),
  );

  if (!blob || blob.size >= file.size) {
    return file;
  }

  const baseName = file.name.replace(
    /\.[^.]+$/,
    "",
  );

  return new File(
    [blob],
    `${baseName}.webp`,
    {
      type: "image/webp",
      lastModified: Date.now(),
    },
  );
}
