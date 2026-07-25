"use server";

import {
  revalidatePath,
} from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

const IMAGE_BUCKET =
  "establishment-images";

const MAX_FILE_SIZE =
  5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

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

function getFileExtension(
  file: File,
): string {
  const extensionByType: Record<
    string,
    string
  > = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
  };

  return extensionByType[file.type] ??
    "jpg";
}

export async function uploadEstablishmentImage(
  formData: FormData,
) {
  const establishmentId =
    getString(
      formData,
      "establishmentId",
    );

  const altText =
    getString(formData, "altText");

  const image =
    formData.get("image");

  if (!establishmentId) {
    redirect("/dashboard");
  }

  if (
    !(image instanceof File) ||
    image.size === 0
  ) {
    redirect(
      getPhotosUrl(establishmentId, {
        error:
          "Seleccioná una imagen para subir.",
      }),
    );
  }

  if (
    !ALLOWED_IMAGE_TYPES.includes(
      image.type,
    )
  ) {
    redirect(
      getPhotosUrl(establishmentId, {
        error:
          "La imagen debe ser JPG, PNG o WebP.",
      }),
    );
  }

  if (image.size > MAX_FILE_SIZE) {
    redirect(
      getPhotosUrl(establishmentId, {
        error:
          "La imagen no puede superar los 5 MB.",
      }),
    );
  }

  const supabase =
    await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  /*
   * La ruta debe coincidir con la estructura
   * utilizada por las políticas de Storage:
   *
   * userId/establishmentId/fileName
   */
  const extension =
    getFileExtension(image);

  const storagePath = [
    user.id,
    establishmentId,
    `${crypto.randomUUID()}.${extension}`,
  ].join("/");

  const {
    data: currentImages,
    error: imagesError,
  } = await supabase
    .from("establishment_images")
    .select("id, is_cover")
    .eq(
      "establishment_id",
      establishmentId,
    );

  if (imagesError) {
    console.error(
      "Could not verify current images:",
      imagesError,
    );

    redirect(
      getPhotosUrl(establishmentId, {
        error:
          "No pudimos verificar las imágenes existentes.",
      }),
    );
  }

  const hasCover =
    (currentImages ?? []).some(
      (currentImage) =>
        currentImage.is_cover,
    );

  const displayOrder =
    currentImages?.length ?? 0;

  const {
    error: uploadError,
  } = await supabase.storage
    .from(IMAGE_BUCKET)
    .upload(storagePath, image, {
      contentType: image.type,
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    console.error(
      "Could not upload image:",
      uploadError,
    );

    redirect(
      getPhotosUrl(establishmentId, {
        error:
          "No pudimos subir la imagen.",
      }),
    );
  }

  const {
    error: insertError,
  } = await supabase
    .from("establishment_images")
    .insert({
      establishment_id:
        establishmentId,

      storage_path:
        storagePath,

      alt_text:
        altText || null,

      display_order:
        displayOrder,

      /*
       * La primera imagen se convierte
       * automáticamente en portada.
       */
      is_cover:
        !hasCover,
    });

  if (insertError) {
    /*
     * Si falla la base de datos,
     * eliminamos el archivo para no dejar
     * una imagen huérfana en Storage.
     */
    await supabase.storage
      .from(IMAGE_BUCKET)
      .remove([storagePath]);

    console.error(
      "Could not register image:",
      insertError,
    );

    redirect(
      getPhotosUrl(establishmentId, {
        error:
          "La imagen se subió, pero no pudimos registrarla.",
      }),
    );
  }

  revalidatePath(
    `/dashboard/establishments/${establishmentId}`,
  );

  revalidatePath(
    `/dashboard/establishments/${establishmentId}/photos`,
  );

  redirect(
    getPhotosUrl(establishmentId, {
      message:
        "La imagen se agregó correctamente.",
    }),
  );
}

export async function setCoverImage(
  formData: FormData,
) {
  const establishmentId =
    getString(
      formData,
      "establishmentId",
    );

  const imageId =
    getString(formData, "imageId");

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

  const supabase =
    await createClient();

  const { error } =
    await supabase.rpc(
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

  revalidatePath(
    `/dashboard/establishments/${establishmentId}`,
  );

  revalidatePath(
    `/dashboard/establishments/${establishmentId}/photos`,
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
  const establishmentId =
    getString(
      formData,
      "establishmentId",
    );

  const imageId =
    getString(formData, "imageId");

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

  const supabase =
    await createClient();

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
      "Could not delete image row:",
      deleteRowError,
    );

    redirect(
      getPhotosUrl(establishmentId, {
        error:
          "No pudimos eliminar la imagen.",
      }),
    );
  }

  const {
    error: storageError,
  } = await supabase.storage
    .from(IMAGE_BUCKET)
    .remove([
      image.storage_path,
    ]);

  if (storageError) {
    console.error(
      "Could not remove storage file:",
      storageError,
    );
  }

  /*
   * Si eliminamos la portada,
   * elegimos otra imagen automáticamente.
   */
  if (image.is_cover) {
    const {
      data: nextImage,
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

  revalidatePath(
    `/dashboard/establishments/${establishmentId}`,
  );

  revalidatePath(
    `/dashboard/establishments/${establishmentId}/photos`,
  );

  redirect(
    getPhotosUrl(establishmentId, {
      message:
        "La imagen se eliminó correctamente.",
    }),
  );
}