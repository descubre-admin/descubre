import { ESTABLISHMENT_IMAGE_BUCKET } from "@/constants/establishmentImages";
import { createPublicClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import type {
  CreatePromotionInput,
  ManagedPromotion,
  Promotion,
  PromotionStatus,
  PublicPromotionListing,
  UpdatePromotionInput,
} from "@/types/promotion";

const PROMOTION_IMAGE_BUCKET =
  "promotion-images";

type PromotionRow = {
  id: string;
  establishment_id: string;
  title: string;
  slug: string;
  short_description: string | null;
  description: string | null;
  terms_and_conditions: string | null;
  status: PromotionStatus;
  starts_at: string | null;
  ends_at: string | null;
  original_price: number | null;
  promotional_price: number | null;
  currency_code: string;
  discount_percentage: number | null;
  is_featured: boolean;
  menu_ids: string[];
  weekdays: number[];
  daily_from: string | null;
  daily_until: string | null;
  created_at: string;
  updated_at: string;
};

type PublicPromotionRow = PromotionRow & {
  establishments: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    address: string | null;
    whatsapp: string | null;
    status: string;
    cities: {
      name: string;
      slug: string;
    };
    categories: {
      name: string;
      slug: string;
    };
  };
};

type ManagedPromotionRow = PromotionRow & {
  establishments: {
    id: string;
    name: string;
    slug: string;
    cities: {
      name: string;
      slug: string;
    };
    categories: {
      name: string;
      slug: string;
    };
  };
};

type ManagedPromotionMembershipRow = {
  establishment_id: string;
};

type PromotionCoverImageRow = {
  establishment_id: string;
  storage_path: string;
  alt_text: string | null;
};

type PromotionImageRow = {
  promotion_id: string;
  storage_path: string;
  alt_text: string | null;
};

const PROMOTION_SELECT = `
  id,
  establishment_id,
  title,
  slug,
  short_description,
  description,
  terms_and_conditions,
  status,
  starts_at,
  ends_at,
  original_price,
  promotional_price,
  currency_code,
  discount_percentage,
  is_featured,
  menu_ids,
  weekdays,
  daily_from,
  daily_until,
  created_at,
  updated_at
`;

const PUBLIC_PROMOTION_SELECT = `
  ${PROMOTION_SELECT},
  establishments!inner (
    id,
    name,
    slug,
    description,
    address,
    whatsapp,
    status,
    cities!inner (
      name,
      slug
    ),
    categories!inner (
      name,
      slug
    )
  )
`;

const MANAGED_PROMOTION_SELECT = `
  ${PROMOTION_SELECT},
  establishments!inner (
    id,
    name,
    slug,
    cities!inner (
      name,
      slug
    ),
    categories!inner (
      name,
      slug
    )
  )
`;

export async function findManagedPromotionsByUserId(
  userId: string,
): Promise<ManagedPromotion[]> {
  const supabase = await createClient();

  const { data: memberships, error: membershipsError } =
    await supabase
      .from("establishment_members")
      .select("establishment_id")
      .eq("user_id", userId)
      .in("role", ["owner", "manager"])
      .overrideTypes<
        ManagedPromotionMembershipRow[],
        { merge: false }
      >();

  if (membershipsError) {
    throw new Error(
      `Could not load promotion memberships: ${membershipsError.message}`,
    );
  }

  const establishmentIds = [
    ...new Set(
      (memberships ?? []).map(
        (membership) => membership.establishment_id,
      ),
    ),
  ];

  if (establishmentIds.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("promotions")
    .select(MANAGED_PROMOTION_SELECT)
    .in("establishment_id", establishmentIds)
    .order("updated_at", { ascending: false })
    .overrideTypes<
      ManagedPromotionRow[],
      { merge: false }
    >();

  if (error) {
    throw new Error(
      `Could not load managed promotions: ${error.message}`,
    );
  }

  const promotions = data ?? [];

  if (promotions.length === 0) {
    return [];
  }

  const { data: coverImages, error: coverImagesError } = await supabase
    .from("establishment_images")
    .select("establishment_id, storage_path, alt_text")
    .in("establishment_id", establishmentIds)
    .eq("is_cover", true)
    .overrideTypes<PromotionCoverImageRow[], { merge: false }>();

  if (coverImagesError) {
    console.error("Could not load cover images for managed promotions:", coverImagesError.message);
  }

  const coversByEstablishment = new Map(
    (coverImages ?? []).map((image) => [
      image.establishment_id,
      supabase.storage.from(ESTABLISHMENT_IMAGE_BUCKET).getPublicUrl(image.storage_path)
        .data.publicUrl,
    ]),
  );

  const promotionIds = promotions.map(
    (promotion) => promotion.id,
  );

  const {
    data: promotionImages,
    error: promotionImagesError,
  } = await supabase
    .from("promotion_images")
    .select(`
      promotion_id,
      storage_path,
      alt_text
    `)
    .in("promotion_id", promotionIds)
    .overrideTypes<
      PromotionImageRow[],
      { merge: false }
    >();

  if (promotionImagesError) {
    throw new Error(
      `Could not load managed promotion images: ${promotionImagesError.message}`,
    );
  }

  const promotionImageByPromotionId = new Map(
    (promotionImages ?? []).map((image) => [
      image.promotion_id,
      image,
    ]),
  );

  return Promise.all(
    promotions.map(async (promotion) => {
      const promotionImage =
        promotionImageByPromotionId.get(promotion.id);

      let imageUrl: string | null = null;

      if (promotionImage) {
        const { data: signedUrlData, error: signedUrlError } =
          await supabase.storage
            .from(PROMOTION_IMAGE_BUCKET)
            .createSignedUrl(
              promotionImage.storage_path,
              60 * 60,
            );

        if (signedUrlError) {
          console.error(
            "Could not create managed promotion image URL:",
            signedUrlError,
          );
        } else {
          imageUrl = signedUrlData.signedUrl;
        }
      }

      const basePromotion = mapPromotionRow(promotion);

      return {
        ...basePromotion,
        establishmentName:
          promotion.establishments.name,
        establishmentSlug:
          promotion.establishments.slug,
        establishmentCategoryName:
          promotion.establishments.categories.name,
        establishmentCategorySlug:
          promotion.establishments.categories.slug,
        cityName:
          promotion.establishments.cities.name,
        citySlug:
          promotion.establishments.cities.slug,
        imageUrl,
        coverImageUrl: coversByEstablishment.get(promotion.establishment_id) ?? null,
        imageAlt:
          promotionImage?.alt_text ?? promotion.title,
      };
    }),
  );
}

export async function findPromotionsByEstablishmentId(
  establishmentId: string,
): Promise<Promotion[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("promotions")
    .select(PROMOTION_SELECT)
    .eq(
      "establishment_id",
      establishmentId,
    )
    .order("created_at", {
      ascending: false,
    })
    .overrideTypes<
      PromotionRow[],
      {
        merge: false;
      }
    >();

  if (error) {
    throw new Error(
      `Could not load establishment promotions: ${error.message}`,
    );
  }

  return (data ?? []).map(
    mapPromotionRow,
  );
}

export async function findPromotionById(
  promotionId: string,
): Promise<Promotion | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("promotions")
    .select(PROMOTION_SELECT)
    .eq("id", promotionId)
    .maybeSingle()
    .overrideTypes<
      PromotionRow | null,
      {
        merge: false;
      }
    >();

  if (error) {
    throw new Error(
      `Could not load promotion: ${error.message}`,
    );
  }

  return data
    ? mapPromotionRow(data)
    : null;
}

export async function findEstablishmentPublicPromotions(establishmentId: string) {
  return findPublicPromotions(undefined, 100, { establishmentId });
}

export async function findPublicPromotionById(promotionId: string) {
  return (await findPublicPromotions(undefined, 1, { promotionId }))[0] ?? null;
}

export async function findPublicPromotions(
  citySlug?: string,
  limit = 100,
  only: { establishmentId?: string; promotionId?: string } = {},
): Promise<PublicPromotionListing[]> {
  const supabase = createPublicClient();

  let query = supabase
    .from("promotions")
    .select(PUBLIC_PROMOTION_SELECT)
    .in("status", [
      "active",
      "scheduled",
    ])
    .eq(
      "establishments.status",
      "published",
    )
    .eq("establishments.cities.is_active", true)
    .eq("establishments.cities.is_public", true);

  if (only.establishmentId) query = query.eq("establishment_id", only.establishmentId);
  if (only.promotionId) query = query.eq("id", only.promotionId);

  if (citySlug) {
    query = query.eq(
      "establishments.cities.slug",
      citySlug,
    );
  }

  const { data, error } = await query
    .order("is_featured", {
      ascending: false,
    })
    .order("created_at", {
      ascending: false,
    })
    .limit(limit)
    .overrideTypes<
      PublicPromotionRow[],
      {
        merge: false;
      }
    >();

  if (error) {
    throw new Error(
      `Could not load public promotions: ${error.message}`,
    );
  }

  const now = new Date();

  const visiblePromotions = (
    data ?? []
  ).filter((promotion) =>
    isPromotionPubliclyVisible(
      promotion,
      now,
    ),
  );

  if (
    visiblePromotions.length === 0
  ) {
    return [];
  }

  const establishmentIds = [
    ...new Set(
      visiblePromotions.map(
        (promotion) =>
          promotion.establishment_id,
      ),
    ),
  ];

  const {
    data: coverImages,
    error: coverImagesError,
  } = await supabase
    .from("establishment_images")
    .select(`
      establishment_id,
      storage_path,
      alt_text
    `)
    .in(
      "establishment_id",
      establishmentIds,
    )
    .eq("is_cover", true)
    .overrideTypes<
      PromotionCoverImageRow[],
      {
        merge: false;
      }
    >();

  if (coverImagesError) {
    throw new Error(
      `Could not load promotion cover images: ${coverImagesError.message}`,
    );
  }

  const promotionIds =
    visiblePromotions.map(
      (promotion) => promotion.id,
    );

  const {
    data: promotionImages,
    error: promotionImagesError,
  } = await supabase
    .from("promotion_images")
    .select(`
      promotion_id,
      storage_path,
      alt_text
    `)
    .in(
      "promotion_id",
      promotionIds,
    )
    .overrideTypes<
      PromotionImageRow[],
      {
        merge: false;
      }
    >();

  if (promotionImagesError) {
    throw new Error(
      `Could not load promotion images: ${promotionImagesError.message}`,
    );
  }

  const coverImageByEstablishmentId =
    new Map(
      (coverImages ?? []).map(
        (image) => [
          image.establishment_id,
          image,
        ],
      ),
    );

  const promotionImageByPromotionId =
    new Map(
      (promotionImages ?? []).map(
        (image) => [
          image.promotion_id,
          image,
        ],
      ),
    );

  const mappedPromotions = await Promise.all(
    visiblePromotions.map(async (promotion) => {
      const coverImage =
        coverImageByEstablishmentId.get(
          promotion.establishment_id,
        );

      const promotionImage =
        promotionImageByPromotionId.get(
          promotion.id,
        );

      let promotionImageUrl:
        | string
        | null = null;

      let coverImageUrl:
        | string
        | null = null;

      if (promotionImage) {
        const { data, error } =
          await supabase.storage
            .from(
              PROMOTION_IMAGE_BUCKET,
            )
            .createSignedUrl(
              promotionImage.storage_path,
              60 * 60,
            );

        if (error) {
          console.error(
            "Could not create signed promotion image URL:",
            error,
          );
        } else {
          promotionImageUrl =
            data.signedUrl;
        }
      }

      if (coverImage) {
        const {
          data: publicUrlData,
        } = supabase.storage
          .from(
            ESTABLISHMENT_IMAGE_BUCKET,
          )
          .getPublicUrl(
            coverImage.storage_path,
          );

        coverImageUrl =
          publicUrlData.publicUrl;
      }

      return mapPublicPromotionRow(
        promotion,
        promotionImageUrl,
        promotionImage?.alt_text ??
          promotion.title,
        coverImageUrl,
        coverImage?.alt_text ??
          promotion.establishments.name,
      );
    }),
  );

  return mappedPromotions.sort(
    comparePublicPromotions,
  );
}

export async function createPromotion(
  input: CreatePromotionInput,
): Promise<Promotion> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("promotions")
    .insert({
      establishment_id:
        input.establishmentId,
      title: input.title,
      slug: input.slug,
      short_description:
        input.shortDescription ?? null,
      description:
        input.description ?? null,
      terms_and_conditions:
        input.termsAndConditions ?? null,
      status:
        input.status ?? "draft",
      starts_at:
        input.startsAt ?? null,
      ends_at:
        input.endsAt ?? null,
      original_price:
        input.originalPrice ?? null,
      promotional_price:
        input.promotionalPrice ?? null,
      currency_code:
        input.currencyCode ?? "ARS",
      discount_percentage:
        input.discountPercentage ?? null,
      is_featured:
        input.isFeatured ?? false,
      menu_ids: input.menuIds ?? [],
      weekdays: input.weekdays ?? [],
      daily_from: input.dailyFrom ?? null,
      daily_until: input.dailyUntil ?? null,
    })
    .select(PROMOTION_SELECT)
    .single()
    .overrideTypes<
      PromotionRow,
      {
        merge: false;
      }
    >();

  if (error) {
    throw new Error(
      `Could not create promotion: ${error.message}`,
    );
  }

  return mapPromotionRow(data);
}

export async function updatePromotion(
  input: UpdatePromotionInput,
): Promise<Promotion> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("promotions")
    .update({
      title: input.title,
      slug: input.slug,
      short_description:
        input.shortDescription ?? null,
      description:
        input.description ?? null,
      terms_and_conditions:
        input.termsAndConditions ?? null,
      status: input.status,
      starts_at:
        input.startsAt ?? null,
      ends_at:
        input.endsAt ?? null,
      original_price:
        input.originalPrice ?? null,
      promotional_price:
        input.promotionalPrice ?? null,
      currency_code:
        input.currencyCode,
      discount_percentage:
        input.discountPercentage ?? null,
      is_featured:
        input.isFeatured,
      ...(input.menuIds && { menu_ids: input.menuIds }),
      weekdays: input.weekdays ?? [],
      daily_from: input.dailyFrom ?? null,
      daily_until: input.dailyUntil ?? null,
    })
    .eq("id", input.id)
    .eq("updated_at", input.expectedUpdatedAt)
    .select(PROMOTION_SELECT)
    .maybeSingle()
    .overrideTypes<
      PromotionRow | null,
      {
        merge: false;
      }
    >();

  if (error) {
    throw new Error(
      `Could not update promotion: ${error.message}`,
    );
  }

  if (!data) {
    throw new Error(
      "La promoción fue modificada o eliminada desde otra pestaña. Recargá la página antes de guardar nuevamente.",
    );
  }

  return mapPromotionRow(data);
}

export async function updatePromotionStatus(
  promotionId: string,
  status: PromotionStatus,
  expectedUpdatedAt?: string,
): Promise<Promotion> {
  const supabase = await createClient();

  const updateValues =
    status === "active"
      ? {
          status,
          starts_at: null,
        }
      : {
          status,
        };

  let query = supabase
    .from("promotions")
    .update(updateValues)
    .eq("id", promotionId);

  if (expectedUpdatedAt) {
    query = query.eq(
      "updated_at",
      expectedUpdatedAt,
    );
  }

  const { data, error } = await query
    .select(PROMOTION_SELECT)
    .maybeSingle()
    .overrideTypes<
      PromotionRow | null,
      {
        merge: false;
      }
    >();

  if (error) {
    throw new Error(
      `Could not update promotion status: ${error.message}`,
    );
  }

  if (!data) {
    throw new Error(
      "La promoción fue modificada o eliminada desde otra pestaña. Recargá la página e intentá nuevamente.",
    );
  }

  return mapPromotionRow(data);
}

export async function deletePromotion(
  promotionId: string,
): Promise<void> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("promotions")
    .delete()
    .eq("id", promotionId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(
      `Could not delete promotion: ${error.message}`,
    );
  }

  if (!data) {
    throw new Error(
      "La promoción ya fue eliminada o no tenés permiso para eliminarla.",
    );
  }
}

function isPromotionPubliclyVisible(
  promotion: PublicPromotionRow,
  now: Date,
): boolean {
  if (
    promotion.status !== "active" &&
    promotion.status !== "scheduled"
  ) {
    return false;
  }

  if (promotion.starts_at) {
    const startsAt = new Date(
      promotion.starts_at,
    );

    if (
      Number.isNaN(
        startsAt.getTime(),
      ) ||
      startsAt > now
    ) {
      return false;
    }
  }

  if (promotion.ends_at) {
    const endsAt = new Date(
      promotion.ends_at,
    );

    if (
      Number.isNaN(
        endsAt.getTime(),
      ) ||
      endsAt <= now
    ) {
      return false;
    }
  }

  return true;
}

function comparePublicPromotions(
  firstPromotion: PublicPromotionListing,
  secondPromotion: PublicPromotionListing,
): number {
  if (
    firstPromotion.isFeatured !==
    secondPromotion.isFeatured
  ) {
    return firstPromotion.isFeatured
      ? -1
      : 1;
  }

  const firstEndDate =
    getTimestampOrInfinity(
      firstPromotion.endsAt,
    );

  const secondEndDate =
    getTimestampOrInfinity(
      secondPromotion.endsAt,
    );

  if (
    firstEndDate !== secondEndDate
  ) {
    return (
      firstEndDate -
      secondEndDate
    );
  }

  return (
    new Date(
      secondPromotion.createdAt,
    ).getTime() -
    new Date(
      firstPromotion.createdAt,
    ).getTime()
  );
}

function getTimestampOrInfinity(
  value: string | null,
): number {
  if (!value) {
    return Number.POSITIVE_INFINITY;
  }

  const timestamp =
    new Date(value).getTime();

  return Number.isNaN(timestamp)
    ? Number.POSITIVE_INFINITY
    : timestamp;
}

function mapPromotionRow(
  row: PromotionRow,
): Promotion {
  return {
    id: row.id,
    establishmentId:
      row.establishment_id,
    title: row.title,
    slug: row.slug,
    shortDescription:
      row.short_description,
    description: row.description,
    termsAndConditions:
      row.terms_and_conditions,
    status: row.status,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    originalPrice:
      row.original_price !== null
        ? Number(
            row.original_price,
          )
        : null,
    promotionalPrice:
      row.promotional_price !==
      null
        ? Number(
            row.promotional_price,
          )
        : null,
    currencyCode:
      row.currency_code,
    discountPercentage:
      row.discount_percentage !==
      null
        ? Number(
            row.discount_percentage,
          )
        : null,
    isFeatured: row.is_featured,
    menuIds: row.menu_ids,
    weekdays: row.weekdays,
    dailyFrom: row.daily_from?.slice(0, 5) ?? null,
    dailyUntil: row.daily_until?.slice(0, 5) ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapPublicPromotionRow(
  row: PublicPromotionRow,
  imageUrl: string | null,
  imageAlt: string,
  coverImageUrl: string | null,
  coverImageAlt: string,
): PublicPromotionListing {
  return {
    id: row.id,
    establishmentId:
      row.establishment_id,
    title: row.title,
    slug: row.slug,
    shortDescription:
      row.short_description,
    description: row.description,
    termsAndConditions:
      row.terms_and_conditions,
    status: row.status,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    originalPrice:
      row.original_price !== null
        ? Number(
            row.original_price,
          )
        : null,
    promotionalPrice:
      row.promotional_price !==
      null
        ? Number(
            row.promotional_price,
          )
        : null,
    currencyCode:
      row.currency_code,
    discountPercentage:
      row.discount_percentage !==
      null
        ? Number(
            row.discount_percentage,
          )
        : null,
    isFeatured: row.is_featured,
    menuIds: row.menu_ids,
    weekdays: row.weekdays,
    dailyFrom: row.daily_from?.slice(0, 5) ?? null,
    dailyUntil: row.daily_until?.slice(0, 5) ?? null,
    createdAt: row.created_at,

    businessName:
      row.establishments.name,
    businessSlug:
      row.establishments.slug,
    businessDescription:
      row.establishments.description,
    businessAddress:
      row.establishments.address,
    businessWhatsapp:
      row.establishments.whatsapp,

    cityName:
      row.establishments.cities.name,
    citySlug:
      row.establishments.cities.slug,

    categoryName:
      row.establishments.categories
        .name,
    categorySlug:
      row.establishments.categories
        .slug,

    imageUrl,
    imageAlt,
    coverImageUrl,
    coverImageAlt,
  };
}
