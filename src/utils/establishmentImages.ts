import {
  ALLOWED_ESTABLISHMENT_IMAGE_TYPES,
  ESTABLISHMENT_IMAGE_EXTENSIONS,
  MAX_ESTABLISHMENT_IMAGE_SIZE,
} from "@/constants/establishmentImages";

type AllowedEstablishmentImageType =
  (typeof ALLOWED_ESTABLISHMENT_IMAGE_TYPES)[number];

export type ImageValidationResult =
  | {
      valid: true;
    }
  | {
      valid: false;
      message: string;
    };

function isAllowedEstablishmentImageType(
  imageType: string,
): imageType is AllowedEstablishmentImageType {
  return ALLOWED_ESTABLISHMENT_IMAGE_TYPES.includes(
    imageType as AllowedEstablishmentImageType,
  );
}

function formatMegabytes(bytes: number): string {
  return `${bytes / (1024 * 1024)} MB`;
}

export function validateEstablishmentImage(
  image: File,
): ImageValidationResult {
  if (image.size === 0) {
    return {
      valid: false,
      message: "Seleccioná una imagen para subir.",
    };
  }

  if (!isAllowedEstablishmentImageType(image.type)) {
    return {
      valid: false,
      message: "La imagen debe ser JPG, PNG o WebP.",
    };
  }

  if (image.size > MAX_ESTABLISHMENT_IMAGE_SIZE) {
    return {
      valid: false,
      message: `La imagen no puede superar los ${formatMegabytes(
        MAX_ESTABLISHMENT_IMAGE_SIZE,
      )}.`,
    };
  }

  return {
    valid: true,
  };
}

export function getEstablishmentImageExtension(
  image: File,
): string {
  if (!isAllowedEstablishmentImageType(image.type)) {
    return "jpg";
  }

  return ESTABLISHMENT_IMAGE_EXTENSIONS[image.type];
}

export function createEstablishmentImagePath(
  userId: string,
  establishmentId: string,
  image: File,
): string {
  const extension =
    getEstablishmentImageExtension(image);

  const fileName = `${crypto.randomUUID()}.${extension}`;

  return [
    userId,
    establishmentId,
    fileName,
  ].join("/");
}