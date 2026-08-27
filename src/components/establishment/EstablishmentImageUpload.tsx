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
  MAX_IMAGES_PER_ESTABLISHMENT,
  MAX_IMAGES_PER_UPLOAD,
} from "@/constants/establishmentImages";
import { optimizeImageUploads } from "@/utils/optimizeImageUpload";

type EstablishmentImageUploadProps = {
  action: (
    formData: FormData,
  ) => void | Promise<void>;
  establishmentId: string;
  currentImageCount: number;
};

type SelectedImage = {
  id: string;
  file: File;
  previewUrl: string;
};


function formatFileSize(
  size: number,
): string {
  const megabytes = size / (1024 * 1024);

  return `${megabytes.toFixed(2)} MB`;
}

function createFileId(
  file: File,
): string {
  return [
    file.name,
    file.size,
    file.lastModified,
  ].join("-");
}

function UploadButton({
  disabled,
  imageCount,
}: {
  disabled: boolean;
  imageCount: number;
}) {
  const { pending } = useFormStatus();

  return (
    <div className="space-y-3">
      {pending && (
        <div
          role="status"
          aria-live="polite"
          className="space-y-2"
        >
          <div className="flex items-center justify-between gap-4 text-xs font-medium text-muted-foreground">
            <span>
              Procesando{" "}
              {imageCount === 1
                ? "la imagen"
                : `las ${imageCount} imágenes`}
              …
            </span>

            <span>
              No cierres esta página
            </span>
          </div>

          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full w-1/3 animate-pulse rounded-full bg-primary" />
          </div>
        </div>
      )}

      <button
        type="submit"
        disabled={disabled || pending}
        aria-disabled={disabled || pending}
        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? (
          <LoaderCircle
            aria-hidden="true"
            className="h-4 w-4 animate-spin"
          />
        ) : (
          <Upload
            aria-hidden="true"
            className="h-4 w-4"
          />
        )}

        {pending
          ? `Subiendo ${
              imageCount === 1
                ? "1 imagen"
                : `${imageCount} imágenes`
            }...`
          : `Subir ${
              imageCount === 1
                ? "1 imagen"
                : `${imageCount} imágenes`
            }`}
      </button>
    </div>
  );
}

export function EstablishmentImageUpload({
  action,
  establishmentId,
  currentImageCount,
}: EstablishmentImageUploadProps) {
  const inputRef =
    useRef<HTMLInputElement>(null);

  const selectedImagesRef =
    useRef<SelectedImage[]>([]);

  const [
    selectedImages,
    setSelectedImages,
  ] = useState<SelectedImage[]>([]);

  const [error, setError] =
    useState<string | null>(null);

  const availableSlots = Math.max(
    MAX_IMAGES_PER_ESTABLISHMENT -
      currentImageCount,
    0,
  );

  const maximumSelectableNow = Math.min(
    MAX_IMAGES_PER_UPLOAD,
    availableSlots,
  );

  const hasReachedTotalLimit =
    availableSlots === 0;

  useEffect(() => {
    selectedImagesRef.current =
      selectedImages;
  }, [selectedImages]);

  useEffect(() => {
    return () => {
      selectedImagesRef.current.forEach(
        (image) => {
          URL.revokeObjectURL(
            image.previewUrl,
          );
        },
      );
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
      return `${file.name}: debe ser JPG, PNG o WebP.`;
    }

    if (
      file.size >
      MAX_ESTABLISHMENT_IMAGE_SIZE
    ) {
      return `${file.name}: no puede superar los 15 MB.`;
    }

    if (file.size === 0) {
      return `${file.name}: el archivo está vacío.`;
    }

    return null;
  }

  function updateInputFiles(
    images: SelectedImage[],
  ) {
    if (!inputRef.current) {
      return;
    }

    const dataTransfer =
      new DataTransfer();

    images.forEach((image) => {
      dataTransfer.items.add(
        image.file,
      );
    });

    inputRef.current.files =
      dataTransfer.files;
  }

  function revokePreviews(
    images: SelectedImage[],
  ) {
    images.forEach((image) => {
      URL.revokeObjectURL(
        image.previewUrl,
      );
    });
  }

  function clearSelection() {
    revokePreviews(selectedImages);

    setSelectedImages([]);
    setError(null);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function removeImage(
    imageId: string,
  ) {
    const imageToRemove =
      selectedImages.find(
        (image) =>
          image.id === imageId,
      );

    if (imageToRemove) {
      URL.revokeObjectURL(
        imageToRemove.previewUrl,
      );
    }

    const remainingImages =
      selectedImages.filter(
        (image) =>
          image.id !== imageId,
      );

    setSelectedImages(
      remainingImages,
    );

    updateInputFiles(
      remainingImages,
    );

    setError(null);
  }

  async function handleFileChange(
    event:
      ChangeEvent<HTMLInputElement>,
  ) {
    const files = Array.from(
      event.target.files ?? [],
    );

    if (files.length === 0) {
      clearSelection();
      return;
    }

    if (hasReachedTotalLimit) {
      setError(
        `Este establecimiento ya alcanzó el máximo de ${MAX_IMAGES_PER_ESTABLISHMENT} imágenes.`,
      );

      event.target.value = "";
      return;
    }

    if (
      files.length >
      MAX_IMAGES_PER_UPLOAD
    ) {
      setError(
        `Podés seleccionar hasta ${MAX_IMAGES_PER_UPLOAD} imágenes por carga.`,
      );

      event.target.value = "";
      return;
    }

    if (
      files.length >
      availableSlots
    ) {
      setError(
        `Este establecimiento admite hasta ${MAX_IMAGES_PER_ESTABLISHMENT} imágenes. Actualmente podés subir ${availableSlots} ${
          availableSlots === 1
            ? "imagen más"
            : "imágenes más"
        }.`,
      );

      event.target.value = "";
      return;
    }

    const validationErrors =
      files
        .map(validateFile)
        .filter(
          (
            validationError,
          ): validationError is string =>
            validationError !== null,
        );

    if (
      validationErrors.length > 0
    ) {
      setError(
        validationErrors.join(" "),
      );

      event.target.value = "";
      return;
    }

    const optimizedFiles = await optimizeImageUploads(files);

    const dataTransfer = new DataTransfer();
    optimizedFiles.forEach((file) => dataTransfer.items.add(file));
    event.target.files = dataTransfer.files;

    revokePreviews(
      selectedImages,
    );

    const nextImages =
      optimizedFiles.map((file) => ({
        id: createFileId(file),
        file,
        previewUrl:
          URL.createObjectURL(file),
      }));

    setSelectedImages(nextImages);
    setError(null);
  }

  function handleSubmit(
    event:
      FormEvent<HTMLFormElement>,
  ) {
    const selectedFiles =
      Array.from(
        inputRef.current?.files ??
          [],
      );

    if (hasReachedTotalLimit) {
      event.preventDefault();

      setError(
        `Este establecimiento ya alcanzó el máximo de ${MAX_IMAGES_PER_ESTABLISHMENT} imágenes.`,
      );

      return;
    }

    if (
      selectedImages.length === 0 ||
      selectedFiles.length === 0
    ) {
      event.preventDefault();

      setError(
        "Seleccioná al menos una imagen antes de continuar.",
      );

      return;
    }

    if (
      currentImageCount +
        selectedFiles.length >
      MAX_IMAGES_PER_ESTABLISHMENT
    ) {
      event.preventDefault();

      setError(
        `Este establecimiento admite hasta ${MAX_IMAGES_PER_ESTABLISHMENT} imágenes. Actualmente podés subir ${availableSlots} ${
          availableSlots === 1
            ? "imagen más"
            : "imágenes más"
        }.`,
      );
    }
  }

  return (
    <form
      action={action}
      onSubmit={handleSubmit}
      className="space-y-4 rounded-xl border bg-card p-5 shadow-sm"
    >
      <input
        type="hidden"
        name="establishmentId"
        value={establishmentId}
      />

      <div>
        <h2 className="text-lg font-semibold">
          Agregar imágenes
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Podés subir hasta{" "}
          {MAX_IMAGES_PER_UPLOAD} fotos
          por vez y un máximo total de{" "}
          {MAX_IMAGES_PER_ESTABLISHMENT}{" "}
          fotos por establecimiento.
        </p>

        <p className="mt-2 text-sm font-medium text-foreground">
          {hasReachedTotalLimit
            ? `Ya alcanzaste el máximo de ${MAX_IMAGES_PER_ESTABLISHMENT} fotos.`
            : `Tenés ${currentImageCount} de ${MAX_IMAGES_PER_ESTABLISHMENT} fotos. Podés subir ${
                availableSlots === 1
                  ? "1 más"
                  : `${availableSlots} más`
              }.`}
        </p>

        <p className="mt-1 text-xs text-muted-foreground">
          Formatos admitidos: JPG, PNG y WebP. Hasta 15 MB por archivo original; se optimizan automáticamente a WebP cuando conviene.
        </p>
      </div>

      <input
        ref={inputRef}
        id="establishment-images"
        type="file"
        name="images"
        accept="image/jpeg,image/png,image/webp"
        multiple
        disabled={hasReachedTotalLimit}
        onChange={handleFileChange}
        className="sr-only"
      />

      {selectedImages.length === 0 ? (
        <label
          htmlFor={
            hasReachedTotalLimit
              ? undefined
              : "establishment-images"
          }
          aria-disabled={
            hasReachedTotalLimit
          }
          className={`flex flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center transition ${
            hasReachedTotalLimit
              ? "cursor-not-allowed opacity-50"
              : "cursor-pointer hover:border-primary hover:bg-muted/40"
          }`}
        >
          <ImagePlus className="mb-3 h-9 w-9 text-muted-foreground" />

          <span className="text-sm font-medium">
            {hasReachedTotalLimit
              ? "Límite de imágenes alcanzado"
              : "Seleccionar imágenes"}
          </span>

          {!hasReachedTotalLimit && (
            <span className="mt-1 text-xs text-muted-foreground">
              Podés elegir hasta{" "}
              {maximumSelectableNow}{" "}
              {maximumSelectableNow === 1
                ? "imagen"
                : "imágenes"}{" "}
              en esta carga
            </span>
          )}
        </label>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">
                {selectedImages.length}{" "}
                {selectedImages.length === 1
                  ? "imagen seleccionada"
                  : "imágenes seleccionadas"}
              </p>
              <p className="mt-1 text-xs font-medium text-amber-700">
                Todavía no están guardadas. Tocá “Subir” antes de salir de esta página.
              </p>
            </div>

            <button
              type="button"
              onClick={clearSelection}
              className="text-sm font-medium text-destructive transition hover:opacity-80"
            >
              Quitar todas
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {selectedImages.map(
              (image) => (
                <div
                  key={image.id}
                  className="overflow-hidden rounded-xl border"
                >
                  <div className="relative aspect-[4/3] bg-muted">
                    <Image
                      src={
                        image.previewUrl
                      }
                      alt={`Vista previa de ${image.file.name}`}
                      fill
                      unoptimized
                      className="object-cover"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        removeImage(
                          image.id,
                        )
                      }
                      aria-label={`Quitar ${image.file.name}`}
                      className="absolute right-2 top-2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-background/90 shadow-sm transition hover:bg-background"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="space-y-1 p-3">
                    <p className="truncate text-sm font-medium">
                      {image.file.name}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(
                        image.file.size,
                      )}
                    </p>
                  </div>
                </div>
              ),
            )}
          </div>

          <label
            htmlFor="establishment-images"
            className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-3 text-sm font-medium transition hover:border-primary hover:bg-muted/40"
          >
            <ImagePlus className="h-4 w-4" />
            Cambiar selección
          </label>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="text-sm font-medium text-destructive"
        >
          {error}
        </p>
      )}

      <UploadButton
        disabled={
          selectedImages.length === 0 ||
          hasReachedTotalLimit
        }
        imageCount={
          selectedImages.length
        }
      />
    </form>
  );
}