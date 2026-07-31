"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  ESTABLISHMENT_IMAGE_BUCKET,
} from "@/constants/establishmentImages";
import { createClient } from "@/lib/supabase/server";
import {
  EstablishmentImageServiceError,
  uploadEstablishmentImageService,
} from "@/services/establishmentImageService";

function getString(
  formData: FormData,
  fieldName: string,
): string {
  return String(
    formData.get(fieldName) ?? "",
  ).trim();
}

function getPhotosUrl(
  establishmentId: string,
  parameters?: {
    error?: string;
    message?: string;
  },
): string {
  const baseUrl =
    `/dashboard/establishments/${establishmentId}/photos`;

  const searchParams =
    new URLSearchParams();

  if (parameters?.error) {
    searchParams.set(
      "error",
      parameters.error,
    );
  }

  if (parameters?.message) {
    searchParams.set(
      "message",
      parameters.message,
    );
  }

  const query =
    searchParams.toString();

  return query
    ? `${baseUrl}?${query}`
    : baseUrl;
}

function revalidateEstablishmentImagePaths(
  establishmentId: string,
): void {
  revalidatePath(
    `/dashboard/establishments/${establishmentId}`,
  );

  revalidatePath(
    `/dashboard/establishments/${establishmentId}/photos`,
  );
}

export async function uploadEstablishmentImage(
  formData: FormData,
) {
  const establishmentId = getString(
    formData,
    "establishmentId",
  );

  const altText = getString(
    formData,
    "altText",
  );

  if (!establishmentId) {
    redirect("/dashboard");
  }

  /*
   * El nuevo formulario envía varias imágenes
   * utilizando el campo "images".
   *
   * Dejamos también compatibilidad temporal con
   * el campo anterior "image".
   */
  const multipleImages = formData
    .getAll("images")
    .filter(
      (value): value is File =>
        value instanceof File &&
        value.size > 0,
    );

  const legacyImage = formData.get("image");

  const images =
    multipleImages.length > 0
      ? multipleImages
      : legacyImage instanceof File &&
          legacyImage.size > 0
        ? [legacyImage]
        : [];

  if (images.length === 0) {
    redirect(
      getPhotosUrl(establishmentId, {
        error:
          "Seleccioná al menos una imagen para subir.",
      }),
    );
  }

  const maximumImagesPerUpload = 10;

  if (images.length > maximumImagesPerUpload) {
    redirect(
      getPhotosUrl(establishmentId, {
        error:
          `Podés subir hasta ${maximumImagesPerUpload} imágenes por vez.`,
      }),
    );
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  let uploadedImageCount = 0;

  try {
    /*
     * Las subimos secuencialmente.
     *
     * Esto evita posibles conflictos al calcular
     * el display_order o asignar automáticamente
     * la primera imagen como portada.
     */
    for (const image of images) {
      await uploadEstablishmentImageService({
        establishmentId,
        userId: user.id,
        image,
        altText,
      });

      uploadedImageCount += 1;
    }
  } catch (error) {
    if (
      error instanceof
      EstablishmentImageServiceError
    ) {
      const partialUploadMessage =
        uploadedImageCount > 0
          ? ` Se subieron ${uploadedImageCount} de ${images.length} imágenes antes del error.`
          : "";

      redirect(
        getPhotosUrl(establishmentId, {
          error:
            `${error.message}${partialUploadMessage}`,
        }),
      );
    }

    console.error(
      "Unexpected establishment image upload error:",
      error,
    );

    const partialUploadMessage =
      uploadedImageCount > 0
        ? ` Se subieron ${uploadedImageCount} de ${images.length} imágenes antes del error.`
        : "";

    redirect(
      getPhotosUrl(establishmentId, {
        error:
          `Ocurrió un error inesperado al subir las imágenes.${partialUploadMessage}`,
      }),
    );
  }

  revalidateEstablishmentImagePaths(
    establishmentId,
  );

  const successMessage =
    uploadedImageCount === 1
      ? "La imagen se agregó correctamente."
      : `Las ${uploadedImageCount} imágenes se agregaron correctamente.`;

  redirect(
    getPhotosUrl(establishmentId, {
      message: successMessage,
    }),
  );
}

export async function setCoverImage(
  formData: FormData,
) {
  const establishmentId = getString(
    formData,
    "establishmentId",
  );

  const imageId = getString(
    formData,
    "imageId",
  );

  if (!establishmentId) {
    redirect("/dashboard");
  }

  if (!imageId) {
    redirect(
      getPhotosUrl(establishmentId, {
        error:
          "No pudimos identificar la imagen.",
      }),
    );
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { error } = await supabase.rpc(
    "set_establishment_cover_image",
    {
      target_establishment_id:
        establishmentId,

      target_image_id:
        imageId,
    },
  );

  if (error) {
    console.error(
      "Could not set cover image:",
      error,
    );

    redirect(
      getPhotosUrl(establishmentId, {
        error:
          "No pudimos cambiar la foto de portada.",
      }),
    );
  }

  revalidateEstablishmentImagePaths(
    establishmentId,
  );

  redirect(
    getPhotosUrl(establishmentId, {
      message:
        "La foto de portada se actualizó.",
    }),
  );
}

export async function deleteEstablishmentImage(
  formData: FormData,
) {
  const establishmentId = getString(
    formData,
    "establishmentId",
  );

  const imageId = getString(
    formData,
    "imageId",
  );

  if (!establishmentId) {
    redirect("/dashboard");
  }

  if (!imageId) {
    redirect(
      getPhotosUrl(establishmentId, {
        error:
          "No pudimos identificar la imagen.",
      }),
    );
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const {
    data: image,
    error: imageError,
  } = await supabase
    .from("establishment_images")
    .select(`
      id,
      storage_path,
      is_cover
    `)
    .eq("id", imageId)
    .eq(
      "establishment_id",
      establishmentId,
    )
    .single<{
      id: string;
      storage_path: string;
      is_cover: boolean;
    }>();

  if (imageError || !image) {
    console.error(
      "Could not find image:",
      imageError,
    );

    redirect(
      getPhotosUrl(establishmentId, {
        error:
          "La imagen no existe o no tenés permiso para eliminarla.",
      }),
    );
  }

  /*
   * Primero eliminamos el archivo de Storage.
   *
   * De esta manera, si Storage falla, conservamos
   * la fila de la base de datos y evitamos dejar
   * un archivo huérfano ocupando espacio.
   */
  const {
    error: storageError,
  } = await supabase.storage
    .from(ESTABLISHMENT_IMAGE_BUCKET)
    .remove([
      image.storage_path,
    ]);

  if (storageError) {
    console.error(
      "Could not remove storage file:",
      storageError,
    );

    redirect(
      getPhotosUrl(establishmentId, {
        error:
          "No pudimos eliminar el archivo de la imagen. Intentá nuevamente.",
      }),
    );
  }

  /*
   * Solo después de eliminar correctamente el
   * archivo eliminamos la fila de la base.
   */
  const {
    error: deleteRowError,
  } = await supabase
    .from("establishment_images")
    .delete()
    .eq("id", image.id)
    .eq(
      "establishment_id",
      establishmentId,
    );

  if (deleteRowError) {
    console.error(
      "Storage file was removed but image row could not be deleted:",
      deleteRowError,
    );

    redirect(
      getPhotosUrl(establishmentId, {
        error:
          "El archivo se eliminó, pero no pudimos actualizar la publicación. Intentá nuevamente.",
      }),
    );
  }

  /*
   * Si eliminamos la portada, elegimos otra
   * imagen automáticamente.
   */
  if (image.is_cover) {
    const {
      data: nextImage,
      error: nextImageError,
    } = await supabase
      .from("establishment_images")
      .select("id")
      .eq(
        "establishment_id",
        establishmentId,
      )
      .order("display_order", {
        ascending: true,
      })
      .limit(1)
      .maybeSingle<{
        id: string;
      }>();

    if (nextImageError) {
      console.error(
        "Could not find replacement cover image:",
        nextImageError,
      );
    }

    if (nextImage) {
      const {
        error: coverError,
      } = await supabase.rpc(
        "set_establishment_cover_image",
        {
          target_establishment_id:
            establishmentId,

          target_image_id:
            nextImage.id,
        },
      );

      if (coverError) {
        console.error(
          "Could not choose replacement cover:",
          coverError,
        );
      }
    }
  }

  revalidateEstablishmentImagePaths(
    establishmentId,
  );

  redirect(
    getPhotosUrl(establishmentId, {
      message:
        "La imagen se eliminó correctamente.",
    }),
  );
}