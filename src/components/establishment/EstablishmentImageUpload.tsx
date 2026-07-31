"use client";

import Image from "next/image";
import {
  ChangeEvent,
  FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { ImagePlus, Upload, X } from "lucide-react";
import { useFormStatus } from "react-dom";

import {
  ALLOWED_ESTABLISHMENT_IMAGE_TYPES,
  MAX_ESTABLISHMENT_IMAGE_SIZE,
} from "@/constants/establishmentImages";

type EstablishmentImageUploadProps = {
  action: (formData: FormData) => void | Promise<void>;
  establishmentId: string;
};

type SelectedImage = {
  id: string;
  file: File;
  previewUrl: string;
};

const MAX_IMAGES_PER_UPLOAD = 10;

function formatFileSize(size: number): string {
  const megabytes = size / (1024 * 1024);

  return `${megabytes.toFixed(2)} MB`;
}

function createFileId(file: File): string {
  return `${file.name}-${file.size}-${file.lastModified}`;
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
    <button
      type="submit"
      disabled={disabled || pending}
      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Upload
        className={`h-4 w-4 ${
          pending ? "animate-pulse" : ""
        }`}
      />

      {pending
        ? `Subiendo ${imageCount} ${
            imageCount === 1 ? "imagen" : "imágenes"
          }...`
        : `Subir ${imageCount} ${
            imageCount === 1 ? "imagen" : "imágenes"
          }`}
    </button>
  );
}

export function EstablishmentImageUpload({
  action,
  establishmentId,
}: EstablishmentImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const selectedImagesRef = useRef<SelectedImage[]>([]);

  const [selectedImages, setSelectedImages] = useState<
    SelectedImage[]
  >([]);

  const [error, setError] = useState<string | null>(
    null,
  );

  useEffect(() => {
    selectedImagesRef.current = selectedImages;
  }, [selectedImages]);

  useEffect(() => {
    return () => {
      selectedImagesRef.current.forEach((image) => {
        URL.revokeObjectURL(image.previewUrl);
      });
    };
  }, []);

  function validateFile(file: File): string | null {
    const isAllowedType =
      ALLOWED_ESTABLISHMENT_IMAGE_TYPES.includes(
        file.type as
          (typeof ALLOWED_ESTABLISHMENT_IMAGE_TYPES)[number],
      );

    if (!isAllowedType) {
      return `${file.name}: debe ser JPG, PNG o WebP.`;
    }

    if (file.size > MAX_ESTABLISHMENT_IMAGE_SIZE) {
      return `${file.name}: no puede superar los 5 MB.`;
    }

    if (file.size === 0) {
      return `${file.name}: el archivo está vacío.`;
    }

    return null;
  }

  function updateInputFiles(images: SelectedImage[]) {
    if (!inputRef.current) {
      return;
    }

    const dataTransfer = new DataTransfer();

    images.forEach((image) => {
      dataTransfer.items.add(image.file);
    });

    inputRef.current.files = dataTransfer.files;
  }

  function clearSelection() {
    selectedImages.forEach((image) => {
      URL.revokeObjectURL(image.previewUrl);
    });

    setSelectedImages([]);
    setError(null);

    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function removeImage(imageId: string) {
    const imageToRemove = selectedImages.find(
      (image) => image.id === imageId,
    );

    if (imageToRemove) {
      URL.revokeObjectURL(imageToRemove.previewUrl);
    }

    const remainingImages = selectedImages.filter(
      (image) => image.id !== imageId,
    );

    setSelectedImages(remainingImages);
    updateInputFiles(remainingImages);
    setError(null);
  }

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const files = Array.from(
      event.target.files ?? [],
    );

    if (files.length === 0) {
      clearSelection();
      return;
    }

    if (files.length > MAX_IMAGES_PER_UPLOAD) {
      setError(
        `Podés seleccionar hasta ${MAX_IMAGES_PER_UPLOAD} imágenes por carga.`,
      );

      event.target.value = "";
      return;
    }

    const validationErrors = files
      .map(validateFile)
      .filter(
        (validationError): validationError is string =>
          validationError !== null,
      );

    if (validationErrors.length > 0) {
      setError(validationErrors.join(" "));
      event.target.value = "";
      return;
    }

    selectedImages.forEach((image) => {
      URL.revokeObjectURL(image.previewUrl);
    });

    const nextImages = files.map((file) => ({
      id: createFileId(file),
      file,
      previewUrl: URL.createObjectURL(file),
    }));

    setSelectedImages(nextImages);
    setError(null);
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    const selectedFiles = Array.from(
      inputRef.current?.files ?? [],
    );

    if (
      selectedImages.length === 0 ||
      selectedFiles.length === 0
    ) {
      event.preventDefault();

      setError(
        "Seleccioná al menos una imagen antes de continuar.",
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
          Seleccioná hasta {MAX_IMAGES_PER_UPLOAD} imágenes.
          Formatos admitidos: JPG, PNG y WebP. Tamaño
          máximo por archivo: 5 MB.
        </p>
      </div>

      <input
        ref={inputRef}
        id="establishment-images"
        type="file"
        name="images"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={handleFileChange}
        className="sr-only"
      />

      {selectedImages.length === 0 ? (
        <label
          htmlFor="establishment-images"
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center transition hover:border-primary hover:bg-muted/40"
        >
          <ImagePlus className="mb-3 h-9 w-9 text-muted-foreground" />

          <span className="text-sm font-medium">
            Seleccionar imágenes
          </span>

          <span className="mt-1 text-xs text-muted-foreground">
            Podés elegir varias imágenes al mismo tiempo
          </span>
        </label>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm font-medium">
              {selectedImages.length}{" "}
              {selectedImages.length === 1
                ? "imagen seleccionada"
                : "imágenes seleccionadas"}
            </p>

            <button
              type="button"
              onClick={clearSelection}
              className="text-sm font-medium text-destructive transition hover:opacity-80"
            >
              Quitar todas
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {selectedImages.map((image) => (
              <div
                key={image.id}
                className="overflow-hidden rounded-xl border"
              >
                <div className="relative aspect-[4/3] bg-muted">
                  <Image
                    src={image.previewUrl}
                    alt={`Vista previa de ${image.file.name}`}
                    fill
                    unoptimized
                    className="object-cover"
                  />

                  <button
                    type="button"
                    onClick={() => removeImage(image.id)}
                    aria-label={`Quitar ${image.file.name}`}
                    className="absolute right-2 top-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-background/90 shadow-sm transition hover:bg-background"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-1 p-3">
                  <p className="truncate text-sm font-medium">
                    {image.file.name}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    {formatFileSize(image.file.size)}
                  </p>
                </div>
              </div>
            ))}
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

      {error ? (
        <p
          role="alert"
          className="text-sm font-medium text-destructive"
        >
          {error}
        </p>
      ) : null}

      <UploadButton
        disabled={selectedImages.length === 0}
        imageCount={selectedImages.length}
      />
    </form>
  );
}