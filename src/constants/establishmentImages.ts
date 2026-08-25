export const ESTABLISHMENT_IMAGE_BUCKET =
  "establishment-images";

export const MAX_ESTABLISHMENT_IMAGE_SIZE =
  15 * 1024 * 1024;

export const ALLOWED_ESTABLISHMENT_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export type EstablishmentImageType =
  (typeof ALLOWED_ESTABLISHMENT_IMAGE_TYPES)[number];

export const ESTABLISHMENT_IMAGE_EXTENSIONS: Record<
  EstablishmentImageType,
  string
> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export const MAX_IMAGES_PER_UPLOAD = 10;
export const MAX_IMAGES_PER_ESTABLISHMENT = 15;
