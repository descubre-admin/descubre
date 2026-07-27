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
  file: File;
  previewUrl: string;
};

function formatFileSize(size: number): string {
  const megabytes = size / (1024 * 1024);

  return `${megabytes.toFixed(2)} MB`;
}

function UploadButton({
  disabled,
}: {
  disabled: boolean;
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
        ? "Subiendo imagen..."
        : "Subir imagen"}
    </button>
  );
}

export function EstablishmentImageUpload({
  action,
  establishmentId,
}: EstablishmentImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const [selectedImage, setSelectedImage] =
    useState<SelectedImage | null>(null);

  const [error, setError] = useState<string | null>(
    null,
  );

  useEffect(() => {
    return () => {
      if (selectedImage?.previewUrl) {
        URL.revokeObjectURL(
          selectedImage.previewUrl,
        );
      }
    };
  }, [selectedImage]);

  function clearSelection() {
    if (selectedImage?.previewUrl) {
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

  function validateFile(file: File): string | null {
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

  function handleFileChange(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    if (!file) {
      clearSelection();
      return;
    }

    const validationError = validateFile(file);

    if (validationError) {
      if (selectedImage?.previewUrl) {
        URL.revokeObjectURL(
          selectedImage.previewUrl,
        );
      }

      setError(validationError);
      setSelectedImage(null);
      event.target.value = "";

      return;
    }

    if (selectedImage?.previewUrl) {
      URL.revokeObjectURL(
        selectedImage.previewUrl,
      );
    }

    const previewUrl =
      URL.createObjectURL(file);

    setError(null);
    setSelectedImage({
      file,
      previewUrl,
    });
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    const selectedFile =
      inputRef.current?.files?.[0];

    if (!selectedImage || !selectedFile) {
      event.preventDefault();

      setError(
        "Seleccioná una imagen antes de continuar.",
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
          Agregar imagen
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Formatos admitidos: JPG, PNG y WebP.
          Tamaño máximo: 5 MB.
        </p>
      </div>

      <input
        ref={inputRef}
        id="establishment-image"
        type="file"
        name="image"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="sr-only"
      />

      {!selectedImage ? (
        <label
          htmlFor="establishment-image"
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-8 text-center transition hover:border-primary hover:bg-muted/40"
        >
          <ImagePlus className="mb-3 h-9 w-9 text-muted-foreground" />

          <span className="text-sm font-medium">
            Seleccionar una imagen
          </span>

          <span className="mt-1 text-xs text-muted-foreground">
            Hacé clic para buscarla en tu
            computadora
          </span>
        </label>
      ) : (
        <div className="overflow-hidden rounded-xl border">
          <div className="relative aspect-[4/3] bg-muted">
            <Image
              src={selectedImage.previewUrl}
              alt="Vista previa de la imagen seleccionada"
              fill
              unoptimized
              className="object-cover"
            />

            <button
              type="button"
              onClick={clearSelection}
              aria-label="Quitar imagen seleccionada"
              className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-background/90 shadow-sm transition hover:bg-background"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-1 p-3">
            <p className="truncate text-sm font-medium">
              {selectedImage.file.name}
            </p>

            <p className="text-xs text-muted-foreground">
              {formatFileSize(
                selectedImage.file.size,
              )}
            </p>
          </div>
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
        disabled={!selectedImage}
      />
    </form>
  );
}

