import {
  deletePromotionImageRecord,
  getPromotionImage,
  removePromotionImageFile,
  savePromotionImage,
  uploadPromotionImageFile,
} from "@/repositories/promotionImageRepository";
import { createClient } from "@/lib/supabase/server";
import { validateEstablishmentImage } from "@/utils/establishmentImages";

export type UploadPromotionImageInput = {
  promotionId: string;
  establishmentId: string;
  image: File;
  altText?: string;
};

type PromotionImageServiceErrorCode =
  | "INVALID_IMAGE"
  | "LOAD_IMAGE_FAILED"
  | "UPLOAD_FAILED"
  | "SAVE_FAILED"
  | "DELETE_FAILED";

export class PromotionImageServiceError extends Error {
  constructor(
    public readonly code: PromotionImageServiceErrorCode,
    message: string,
  ) {
    super(message);

    this.name =
      "PromotionImageServiceError";
  }
}

export async function uploadPromotionImageService(
  input: UploadPromotionImageInput,
): Promise<void> {
  const validationResult =
    validateEstablishmentImage(
      input.image,
    );

  if (!validationResult.valid) {
    throw new PromotionImageServiceError(
      "INVALID_IMAGE",
      validationResult.message,
    );
  }

  let currentImage: Awaited<
    ReturnType<
      typeof getPromotionImage
    >
  >;

  try {
    currentImage =
      await getPromotionImage(
        input.promotionId,
      );
  } catch (error) {
    console.error(
      "Could not load current promotion image:",
      error,
    );

    throw new PromotionImageServiceError(
      "LOAD_IMAGE_FAILED",
      "No pudimos verificar la imagen actual de la promoción.",
    );
  }

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new PromotionImageServiceError(
      "UPLOAD_FAILED",
      "No pudimos verificar tu sesión para subir la imagen.",
    );
  }

  const storagePath =
    createPromotionImagePath(
      user.id,
      input.establishmentId,
      input.promotionId,
      input.image,
    );

  try {
    await uploadPromotionImageFile(
      storagePath,
      input.image,
    );
  } catch (error) {
    console.error(
      "Could not upload promotion image:",
      error,
    );

    throw new PromotionImageServiceError(
      "UPLOAD_FAILED",
      "No pudimos subir la imagen de la promoción.",
    );
  }

  try {
    await savePromotionImage(
      input.promotionId,
      storagePath,
      input.altText?.trim() ||
        null,
    );
  } catch (error) {
    console.error(
      "Could not register promotion image:",
      error,
    );

    try {
      await removePromotionImageFile(
        storagePath,
      );
    } catch (cleanupError) {
      console.error(
        "Could not remove orphan promotion image:",
        cleanupError,
      );
    }

    throw new PromotionImageServiceError(
      "SAVE_FAILED",
      "La imagen se subió, pero no pudimos registrarla.",
    );
  }

  if (
    currentImage &&
    currentImage.storage_path !==
      storagePath
  ) {
    try {
      await removePromotionImageFile(
        currentImage.storage_path,
      );
    } catch (error) {
      /*
       * La nueva imagen ya quedó guardada.
       * No hacemos fallar toda la operación
       * si únicamente quedó pendiente limpiar
       * el archivo anterior.
       */
      console.error(
        "Could not remove previous promotion image:",
        error,
      );
    }
  }
}

export async function deletePromotionImageService(
  promotionId: string,
): Promise<void> {
  let currentImage: Awaited<
    ReturnType<
      typeof getPromotionImage
    >
  >;

  try {
    currentImage =
      await getPromotionImage(
        promotionId,
      );
  } catch (error) {
    console.error(
      "Could not load promotion image before deletion:",
      error,
    );

    throw new PromotionImageServiceError(
      "LOAD_IMAGE_FAILED",
      "No pudimos encontrar la imagen de la promoción.",
    );
  }

  if (!currentImage) {
    return;
  }

  try {
    await removePromotionImageFile(
      currentImage.storage_path,
    );
  } catch (error) {
    console.error(
      "Could not delete promotion image file:",
      error,
    );

    throw new PromotionImageServiceError(
      "DELETE_FAILED",
      "No pudimos eliminar el archivo de la imagen.",
    );
  }

  try {
    await deletePromotionImageRecord(
      promotionId,
    );
  } catch (error) {
    console.error(
      "Promotion image file was removed but its record could not be deleted:",
      error,
    );

    throw new PromotionImageServiceError(
      "DELETE_FAILED",
      "El archivo se eliminó, pero no pudimos actualizar la promoción.",
    );
  }
}

function createPromotionImagePath(
  userId: string,
  establishmentId: string,
  promotionId: string,
  image: File,
): string {
  const extension =
    getSafeFileExtension(image);

  // Conservamos el userId como primer segmento para ser compatibles
  // con las políticas históricas del bucket promotion-images.
  return [
    userId,
    establishmentId,
    promotionId,
    `cover.${extension}`,
  ].join("/");
}

function getSafeFileExtension(
  image: File,
): "jpg" | "png" | "webp" {
  switch (image.type) {
    case "image/png":
      return "png";

    case "image/webp":
      return "webp";

    case "image/jpeg":
    default:
      return "jpg";
  }
}