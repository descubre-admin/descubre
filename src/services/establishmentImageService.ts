import {
  createEstablishmentImage,
  findCurrentEstablishmentImages,
  findEstablishmentImages,
  removeEstablishmentImageFile,
  uploadEstablishmentImageFile,
} from "@/repositories/establishmentImageRepository";

import type {
  EstablishmentImage,
} from "@/types/establishmentImage";

import {
  createEstablishmentImagePath,
  validateEstablishmentImage,
} from "@/utils/establishmentImages";

export type UploadEstablishmentImageInput = {
  establishmentId: string;
  userId: string;
  image: File;
  altText?: string;
};

export class EstablishmentImageServiceError extends Error {
  constructor(
    public readonly code:
      | "INVALID_IMAGE"
      | "LOAD_IMAGES_FAILED"
      | "UPLOAD_FAILED"
      | "CREATE_FAILED",
    message: string,
  ) {
    super(message);

    this.name =
      "EstablishmentImageServiceError";
  }
}

export async function getEstablishmentImages(
  establishmentId: string,
): Promise<EstablishmentImage[]> {
  try {
    return await findEstablishmentImages(
      establishmentId,
    );
  } catch (error) {
    console.error(
      "Could not load establishment images:",
      error,
    );

    throw new EstablishmentImageServiceError(
      "LOAD_IMAGES_FAILED",
      "No pudimos cargar las imágenes del establecimiento.",
    );
  }
}

export async function uploadEstablishmentImageService(
  input: UploadEstablishmentImageInput,
): Promise<void> {
  const validationResult =
    validateEstablishmentImage(input.image);

  if (!validationResult.valid) {
    throw new EstablishmentImageServiceError(
      "INVALID_IMAGE",
      validationResult.message,
    );
  }

  let currentImages: Awaited<
    ReturnType<
      typeof findCurrentEstablishmentImages
    >
  >;

  try {
    currentImages =
      await findCurrentEstablishmentImages(
        input.establishmentId,
      );
  } catch (error) {
    console.error(
      "Could not verify current establishment images:",
      error,
    );

    throw new EstablishmentImageServiceError(
      "LOAD_IMAGES_FAILED",
      "No pudimos verificar las imágenes existentes.",
    );
  }

  const hasCover = currentImages.some(
    (currentImage) =>
      currentImage.is_cover,
  );

  const displayOrder =
    currentImages.length;

  const storagePath =
    createEstablishmentImagePath(
      input.userId,
      input.establishmentId,
      input.image,
    );

  try {
    await uploadEstablishmentImageFile(
      storagePath,
      input.image,
    );
  } catch (error) {
    console.error(
      "Could not upload establishment image:",
      error,
    );

    throw new EstablishmentImageServiceError(
      "UPLOAD_FAILED",
      "No pudimos subir la imagen.",
    );
  }

  try {
    await createEstablishmentImage({
      establishmentId:
        input.establishmentId,
      storagePath,
      altText:
        input.altText?.trim() || null,
      displayOrder,
      isCover: !hasCover,
    });
  } catch (error) {
    console.error(
      "Could not register establishment image:",
      error,
    );

    try {
      await removeEstablishmentImageFile(
        storagePath,
      );
    } catch (cleanupError) {
      console.error(
        "Could not remove orphan establishment image:",
        cleanupError,
      );
    }

    throw new EstablishmentImageServiceError(
      "CREATE_FAILED",
      "La imagen se subió, pero no pudimos registrarla.",
    );
  }
}