"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import {
  PromotionImageServiceError,
  deletePromotionImageService,
  uploadPromotionImageService,
} from "@/services/promotionImageService";

type PromotionCityRow = {
  slug: string;
};

type PromotionEstablishmentRow = {
  slug: string;
  cities:
    | PromotionCityRow
    | PromotionCityRow[]
    | null;
};

type PromotionContextRow = {
  id: string;
  establishment_id: string;
  establishments:
    | PromotionEstablishmentRow
    | PromotionEstablishmentRow[]
    | null;
};

function getString(
  formData: FormData,
  fieldName: string,
): string {
  return String(
    formData.get(fieldName) ?? "",
  ).trim();
}

function getFirstRelation<T>(
  relation: T | T[] | null,
): T | null {
  if (!relation) {
    return null;
  }

  if (Array.isArray(relation)) {
    return relation[0] ?? null;
  }

  return relation;
}

function getPromotionImageUrl(
  establishmentId: string,
  promotionId: string,
  parameters?: {
    error?: string;
    message?: string;
  },
): string {
  const baseUrl =
    `/dashboard/establishments/${establishmentId}/promotions/${promotionId}/edit`;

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

  if (
    citySlug &&
    businessSlug
  ) {
    revalidatePath(
      `/${citySlug}/businesses/${businessSlug}`,
    );

    revalidatePath(
      `/${citySlug}/establishments/${businessSlug}`,
    );

    revalidatePath(
      `/${citySlug}/promotions`,
    );
  }

  updateTag("public-content");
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
    console.error(
      "Could not load promotion context:",
      error,
    );

    throw new Error(
      "Could not load promotion context.",
    );
  }

  const establishment =
    getFirstRelation(
      data.establishments,
    );

  const city =
    getFirstRelation(
      establishment?.cities ?? null,
    );

  if (
    !establishment ||
    !city
  ) {
    console.error(
      "Could not resolve promotion establishment context:",
      {
        promotionId,
        establishmentId:
          data.establishment_id,
        establishments:
          data.establishments,
      },
    );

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
    redirect(
      "/login",
    );
  }

  try {
    await uploadPromotionImageService(
      {
        promotionId,
        establishmentId,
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
      "Unexpected promotion image upload error:",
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

  try {
    const context =
      await loadPromotionContext(
        promotionId,
      );

    revalidatePromotionPaths(
      context.citySlug,
      context.businessSlug,
    );
  } catch (error) {
    console.error(
      "Promotion image was uploaded, but paths could not be revalidated:",
      error,
    );

    revalidatePromotionPaths(
      null,
      null,
    );
  }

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

  let context: Awaited<
    ReturnType<
      typeof loadPromotionContext
    >
  >;

  try {
    context =
      await loadPromotionContext(
        promotionId,
      );
  } catch (error) {
    console.error(
      "Could not load context before deleting promotion image:",
      error,
    );

    redirect(
      "/dashboard?error=No+pudimos+cargar+la+promoción.",
    );
  }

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

    console.error(
      "Unexpected promotion image deletion error:",
      error,
    );

    redirect(
      getPromotionImageUrl(
        context.establishmentId,
        promotionId,
        {
          error:
            "No pudimos eliminar la imagen.",
        },
      ),
    );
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