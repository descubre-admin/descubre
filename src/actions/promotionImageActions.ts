"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import {
  PromotionImageServiceError,
  uploadPromotionImageService,
  deletePromotionImageService,
} from "@/services/promotionImageService";

type PromotionContextRow = {
  id: string;
  establishment_id: string;
  establishments: Array<{
    slug: string;
    cities: Array<{
      slug: string;
    }>;
  }>;
};

function getString(
  formData: FormData,
  fieldName: string,
): string {
  return String(
    formData.get(fieldName) ?? "",
  ).trim();
}

function getPromotionImageUrl(
  establishmentId: string,
  promotionId: string,
  parameters?: {
    error?: string;
    message?: string;
  },
): string {
  const baseUrl =`/dashboard/establishments/${establishmentId}/promotions/${promotionId}/edit`;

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

function revalidatePromotionPaths(
  citySlug: string | null,
  businessSlug: string | null,
) {
  revalidatePath(
    "/dashboard",
  );

  revalidatePath(
    "/dashboard/establishments",
  );

  revalidatePath(
    "/promotions",
  );

  if (
    citySlug &&
    businessSlug
  ) {
    revalidatePath(
      `/${citySlug}/businesses/${businessSlug}`,
    );

    revalidatePath(
      `/${citySlug}/promotions`,
    );
  }
}

async function loadPromotionContext(
  promotionId: string,
) {
  const supabase =
    await createClient();

  const {
    data,
    error,
  } = await supabase
    .from("promotions")
    .select(`
      id,
      establishment_id,
      establishments!inner (
        slug,
        cities!inner (
          slug
        )
      )
    `)
    .eq("id", promotionId)
    .single()
    .overrideTypes<
      PromotionContextRow,
      {
        merge: false;
      }
    >();

  if (error || !data) {
    throw new Error(
      "Could not load promotion context.",
    );
  }

  const establishment =
    data.establishments[0];

  const city =
    establishment?.cities[0];

  if (
    !establishment ||
    !city
  ) {
    throw new Error(
      "Could not resolve promotion establishment context.",
    );
  }

  return {
    establishmentId:
      data.establishment_id,
    businessSlug:
      establishment.slug,
    citySlug:
      city.slug,
  };
}

export async function uploadPromotionImage(
  formData: FormData,
) {
  const promotionId =
    getString(
      formData,
      "promotionId",
    );

  const establishmentId =
    getString(
      formData,
      "establishmentId",
    );

  const altText =
    getString(
      formData,
      "altText",
    );

  const image =
    formData.get(
      "image",
    );

  if (
    !promotionId ||
    !establishmentId
  ) {
    redirect(
      "/dashboard",
    );
  }

  if (
    !(image instanceof File) ||
    image.size === 0
  ) {
    redirect(
      getPromotionImageUrl(
        establishmentId,
        promotionId,
        {
          error:
            "Seleccioná una imagen.",
        },
      ),
    );
  }

  const supabase =
    await createClient();

  const {
    data: { user },
  } =
    await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  try {
    await uploadPromotionImageService(
      {
        promotionId,
        establishmentId,
        userId: user.id,
        image,
        altText,
      },
    );
  } catch (error) {
    if (
      error instanceof
      PromotionImageServiceError
    ) {
      redirect(
        getPromotionImageUrl(
          establishmentId,
          promotionId,
          {
            error:
              error.message,
          },
        ),
      );
    }

    console.error(
      error,
    );

    redirect(
      getPromotionImageUrl(
        establishmentId,
        promotionId,
        {
          error:
            "No pudimos subir la imagen.",
        },
      ),
    );
  }

  const context =
    await loadPromotionContext(
      promotionId,
    );

  revalidatePromotionPaths(
    context.citySlug,
    context.businessSlug,
  );

  redirect(
    getPromotionImageUrl(
      establishmentId,
      promotionId,
      {
        message:
          "La imagen se guardó correctamente.",
      },
    ),
  );
}

export async function deletePromotionImage(
  formData: FormData,
) {
  const promotionId =
    getString(
      formData,
      "promotionId",
    );

  if (!promotionId) {
    redirect(
      "/dashboard",
    );
  }

  const context =
    await loadPromotionContext(
      promotionId,
    );

  try {
    await deletePromotionImageService(
      promotionId,
    );
  } catch (error) {
    if (
      error instanceof
      PromotionImageServiceError
    ) {
      redirect(
        getPromotionImageUrl(
          context.establishmentId,
          promotionId,
          {
            error:
              error.message,
          },
        ),
      );
    }

    throw error;
  }

  revalidatePromotionPaths(
    context.citySlug,
    context.businessSlug,
  );

  redirect(
    getPromotionImageUrl(
      context.establishmentId,
      promotionId,
      {
        message:
          "La imagen se eliminó correctamente.",
      },
    ),
  );
}