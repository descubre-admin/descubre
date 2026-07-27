"use server";

import {
  revalidatePath,
} from "next/cache";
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

  const image = formData.get("image");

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

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  try {
    await uploadEstablishmentImageService({
      establishmentId,
      userId: user.id,
      image,
      altText,
    });
  } catch (error) {
    if (
      error instanceof
      EstablishmentImageServiceError
    ) {
      redirect(
        getPhotosUrl(establishmentId, {
          error: error.message,
        }),
      );
    }

    console.error(
      "Unexpected establishment image upload error:",
      error,
    );

    redirect(
      getPhotosUrl(establishmentId, {
        error:
          "Ocurrió un error inesperado al subir la imagen.",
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
    .from(ESTABLISHMENT_IMAGE_BUCKET)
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