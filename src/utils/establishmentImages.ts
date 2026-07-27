import {
  ALLOWED_ESTABLISHMENT_IMAGE_TYPES,
  ESTABLISHMENT_IMAGE_EXTENSIONS,
  MAX_ESTABLISHMENT_IMAGE_SIZE,
} from "@/constants/establishmentImages";

export type ImageValidationResult =
  | {
      valid: true;
    }
  | {
      valid: false;
      message: string;
    };

export function validateEstablishmentImage(
  image: File,
): ImageValidationResult {
  if (image.size === 0) {
    return {
      valid: false,
      message:
        "Seleccioná una imagen para subir.",
    };
  }

  if (
    !ALLOWED_ESTABLISHMENT_IMAGE_TYPES.includes(
      image.type as
        (typeof ALLOWED_ESTABLISHMENT_IMAGE_TYPES)[number],
    )
  ) {
    return {
      valid: false,
      message:
        "La imagen debe ser JPG, PNG o WebP.",
    };
  }

  if (
    image.size >
    MAX_ESTABLISHMENT_IMAGE_SIZE
  ) {
    return {
      valid: false,
      message:
        "La imagen no puede superar los 5 MB.",
    };
  }

  return {
    valid: true,
  };
}

export function getEstablishmentImageExtension(
  image: File,
): string {
  return (
    ESTABLISHMENT_IMAGE_EXTENSIONS[
      image.type
    ] ?? "jpg"
  );
}

export function createEstablishmentImagePath(
  userId: string,
  establishmentId: string,
  image: File,
): string {
  const extension =
    getEstablishmentImageExtension(image);

  return [
    userId,
    establishmentId,
    `${crypto.randomUUID()}.${extension}`,
  ].join("/");
}