import { createClient } from "@/lib/supabase/server";
import type { PlanId } from "@/lib/planPermissions";
import type { AccountStatus } from "@/lib/accountApproval";

import type {
  EstablishmentStatus,
  ManagedEstablishment,
} from "@/types/managedEstablishment";

import type {
  CreateEstablishmentDraftData,
  UpdateEstablishmentDraftData,
} from "@/types/establishmentDraft";

import type { EstablishmentEditData } from "@/types/establishmentEdit";

type MembershipRow = {
  role: "owner" | "manager";
  establishments: {
    id: string;
    name: string;
    slug: string;
    status: EstablishmentStatus;
    updated_at: string;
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

type CoverImageRow = {
  establishment_id: string;
  storage_path: string;
  alt_text: string | null;
};

type EstablishmentEditRow = {
  id: string;
  name: string;
  short_description: string | null;
  description: string | null;
  address: string | null;
  whatsapp: string | null;
  instagram_url: string | null;
  establishment_rubric_links: { rubric_id: string }[];
  latitude: number | null;
  longitude: number | null;
  accommodation_mode: "individual" | "complex";
  categories: {
    name: string;
    slug: string;
  };
  accommodations: {
    price_per_night: string | number | null;
    capacity: number | null;
    bedrooms: number | null;
    bathrooms: number | null;
    minimum_nights: number | null;
    distance_to_beach_meters: number | null;
    has_garage: boolean;
    allows_pets: boolean;
    is_available: boolean;
    accommodation_amenities: {
      amenity_id: string;
    }[];
  } | null;
};

type EstablishmentDeletionManifest = {
  establishmentId: string;
  establishmentName: string;
  establishmentImagePaths: string[];
  promotionImagePaths: string[];
};

export async function findEstablishmentsByUserId(
  userId: string,
): Promise<ManagedEstablishment[]> {
  const supabase = await createClient();

  const { data: memberships, error } =
    await supabase
      .from("establishment_members")
      .select(`
        role,
        establishments!inner (
          id,
          name,
          slug,
          status,
          updated_at,
          cities!inner (
            name,
            slug
          ),
          categories!inner (
            name,
            slug
          )
        )
      `)
      .eq("user_id", userId)
      .order("created_at", {
        ascending: false,
      })
      .overrideTypes<
        MembershipRow[],
        { merge: false }
      >();

  if (error) {
    throw new Error(
      `Could not load managed establishments: ${error.message}`,
    );
  }

  const establishmentIds = (
    memberships ?? []
  ).map(
    (membership) =>
      membership.establishments.id,
  );

  if (establishmentIds.length === 0) {
    return [];
  }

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
      CoverImageRow[],
      { merge: false }
    >();

  if (coverImagesError) {
    throw new Error(
      `Could not load cover images: ${coverImagesError.message}`,
    );
  }

  const coverImageByEstablishmentId =
    new Map(
      (coverImages ?? []).map(
        (coverImage) => [
          coverImage.establishment_id,
          coverImage,
        ],
      ),
    );

  return (memberships ?? []).map(
    (membership) => {
      const establishment =
        membership.establishments;

      const coverImage =
        coverImageByEstablishmentId.get(
          establishment.id,
        );

      let coverImageUrl: string | null =
        null;

      if (coverImage) {
        const { data: publicUrlData } =
          supabase.storage
            .from(
              "establishment-images",
            )
            .getPublicUrl(
              coverImage.storage_path,
            );

        coverImageUrl =
          publicUrlData.publicUrl;
      }

      return {
        id: establishment.id,
        name: establishment.name,
        slug: establishment.slug,
        status: establishment.status,
        categoryName:
          establishment.categories.name,
        categorySlug:
          establishment.categories.slug,
        cityName:
          establishment.cities.name,
        citySlug:
          establishment.cities.slug,
        memberRole: membership.role,
        updatedAt:
          establishment.updated_at,
        coverImageUrl,
        coverImageAlt:
          coverImage?.alt_text ?? null,
      };
    },
  );
}


type ProfilePlanRow = {
  selected_plan_id: PlanId | null;
};

type CategorySlugRow = {
  slug: string;
};


export async function findUserAccountStatus(
  userId: string,
): Promise<AccountStatus | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("account_status")
    .eq("id", userId)
    .maybeSingle<{ account_status: AccountStatus }>();

  if (error) {
    throw new Error(`Could not load account status: ${error.message}`);
  }

  return data?.account_status ?? null;
}

export async function findUserEffectivePlanId(
  userId: string,
): Promise<PlanId | null> {
  const supabase = await createClient();

  const { data: subscription, error: subscriptionError } =
    await supabase
      .from("subscriptions")
      .select("plan_id")
      .eq("user_id", userId)
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle<{ plan_id: PlanId }>();

  if (subscriptionError) {
    throw new Error(
      `Could not load active subscription: ${subscriptionError.message}`,
    );
  }

  if (subscription?.plan_id) {
    return subscription.plan_id;
  }

  // Transitional fallback for accounts created before payment activation.
  // These fields are protected at database level from authenticated clients.
  const { data, error } = await supabase
    .from("profiles")
    .select("selected_plan_id")
    .eq("id", userId)
    .maybeSingle<ProfilePlanRow>();

  if (error) {
    throw new Error(
      `Could not load legacy user plan: ${error.message}`,
    );
  }

  return data?.selected_plan_id ?? null;
}

export async function findCategorySlugById(
  categoryId: string,
): Promise<string | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("categories")
    .select("slug")
    .eq("id", categoryId)
    .maybeSingle<CategorySlugRow>();

  if (error) {
    throw new Error(
      `Could not load category: ${error.message}`,
    );
  }

  return data?.slug ?? null;
}

export async function countOwnedEstablishmentsByCategory(
  userId: string,
  categorySlug: string,
): Promise<number> {
  const supabase = await createClient();

  const { count, error } = await supabase
    .from("establishment_members")
    .select(
      `
        establishment_id,
        establishments!inner (
          category_id,
          categories!inner (
            slug
          )
        )
      `,
      {
        count: "exact",
        head: true,
      },
    )
    .eq("user_id", userId)
    .eq("role", "owner")
    .eq(
      "establishments.categories.slug",
      categorySlug,
    );

  if (error) {
    throw new Error(
      `Could not count owned establishments: ${error.message}`,
    );
  }

  return count ?? 0;
}

export async function insertEstablishmentDraft(
  input: CreateEstablishmentDraftData,
): Promise<string> {
  const supabase = await createClient();

  const {
    data: establishmentId,
    error,
  } = await supabase.rpc(
    "create_establishment_draft",
    {
      establishment_name:
        input.name,

      establishment_slug:
        input.slug,

      establishment_city_id:
        input.cityId,

      establishment_category_id:
        input.categoryId,

      establishment_short_description:
        input.shortDescription,

      establishment_description:
        input.description,

      establishment_address:
        input.address,

      establishment_whatsapp:
        input.whatsapp,

      establishment_instagram_url:
        input.instagramUrl,

      establishment_latitude:
        input.latitude,

      establishment_longitude:
        input.longitude,

      accommodation_price_per_night:
        input.accommodation
          .pricePerNight,

      accommodation_capacity:
        input.accommodation.capacity,

      accommodation_bedrooms:
        input.accommodation.bedrooms,

      accommodation_bathrooms:
        input.accommodation.bathrooms,

      accommodation_minimum_nights:
        input.accommodation
          .minimumNights,

      accommodation_distance_to_beach_meters:
        input.accommodation
          .distanceToBeachMeters,

      accommodation_has_garage:
        input.accommodation.hasGarage,

      accommodation_allows_pets:
        input.accommodation.allowsPets,

      accommodation_is_available:
        input.accommodation.isAvailable,

      accommodation_amenity_ids:
        input.accommodation.amenityIds,
    },
  );

  if (error) {
    throw new Error(
      `Could not create establishment draft: ${error.message}`,
    );
  }

  if (!establishmentId) {
    throw new Error(
      "Could not create establishment draft: no establishment ID was returned.",
    );
  }

  return establishmentId;
}

export async function saveEstablishmentDraft(
  input: UpdateEstablishmentDraftData,
): Promise<void> {
  const supabase = await createClient();

  const { error } = await supabase.rpc(
    "update_establishment_draft",
    {
      target_establishment_id:
        input.establishmentId,

      establishment_name:
        input.name,

      establishment_short_description:
        input.shortDescription,

      establishment_description:
        input.description,

      establishment_address:
        input.address,

      establishment_whatsapp:
        input.whatsapp,

      establishment_instagram_url:
        input.instagramUrl,

      establishment_latitude:
        input.latitude,

      establishment_longitude:
        input.longitude,

      accommodation_price_per_night:
        input.accommodation
          .pricePerNight,

      accommodation_capacity:
        input.accommodation.capacity,

      accommodation_bedrooms:
        input.accommodation.bedrooms,

      accommodation_bathrooms:
        input.accommodation.bathrooms,

      accommodation_minimum_nights:
        input.accommodation
          .minimumNights,

      accommodation_distance_to_beach_meters:
        input.accommodation
          .distanceToBeachMeters,

      accommodation_has_garage:
        input.accommodation.hasGarage,

      accommodation_allows_pets:
        input.accommodation.allowsPets,

      accommodation_is_available:
        input.accommodation.isAvailable,

      accommodation_amenity_ids:
        input.accommodation.amenityIds,
    },
  );

  if (error) {
    throw new Error(
      `Could not update establishment draft: ${error.message}`,
    );
  }
}

export async function findEstablishmentForEdit(
  establishmentId: string,
): Promise<EstablishmentEditData | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("establishments")
    .select(`
      id,
      name,
      short_description,
      description,
      address,
      whatsapp,
      instagram_url,
      establishment_rubric_links ( rubric_id ),
      latitude,
      longitude,
      accommodation_mode,
      categories!inner (
        name,
        slug
      ),
      accommodations (
        price_per_night,
        capacity,
        bedrooms,
        bathrooms,
        minimum_nights,
        distance_to_beach_meters,
        has_garage,
        allows_pets,
        is_available,
        accommodation_amenities (
          amenity_id
        )
      )
    `)
    .eq("id", establishmentId)
    .maybeSingle<EstablishmentEditRow>();

  if (error) {
    throw new Error(
      `Could not load establishment for editing: ${error.message}`,
    );
  }

  if (!data) {
    return null;
  }

  const accommodation =
    data.accommodations;

  return {
    id: data.id,
    name: data.name,
    shortDescription:
      data.short_description,
    description: data.description,
    address: data.address,
    whatsapp: data.whatsapp,
    instagramUrl:
      data.instagram_url,
    rubricIds: data.establishment_rubric_links.map((item) => item.rubric_id),
    latitude: data.latitude,
    longitude: data.longitude,
    accommodationMode: data.accommodation_mode,
    category: {
      name: data.categories.name,
      slug: data.categories.slug,
    },
    accommodation: accommodation
      ? {
          pricePerNight:
            accommodation.price_per_night,
          capacity:
            accommodation.capacity,
          bedrooms:
            accommodation.bedrooms,
          bathrooms:
            accommodation.bathrooms,
          minimumNights:
            accommodation.minimum_nights,
          distanceToBeachMeters:
            accommodation
              .distance_to_beach_meters,
          hasGarage:
            accommodation.has_garage,
          allowsPets:
            accommodation.allows_pets,
          isAvailable:
            accommodation.is_available,
          amenityIds:
            accommodation
              .accommodation_amenities
              .map(
                (item) =>
                  item.amenity_id,
              ),
        }
      : null,
  };
}

export async function replaceEstablishmentRubrics(
  establishmentId: string,
  rubricIds: string[],
): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("replace_establishment_rubrics", {
    target_establishment_id: establishmentId,
    target_rubric_ids: rubricIds,
  });

  if (error) {
    throw new Error(`Could not replace establishment rubrics: ${error.message}`);
  }
}

export type EstablishmentPublicationStatus =
  | "draft"
  | "published";

export async function setEstablishmentPublicationStatus(
  establishmentId: string,
  status: EstablishmentPublicationStatus,
): Promise<EstablishmentPublicationStatus> {
  const supabase = await createClient();

  const {
    data: updatedStatus,
    error,
  } = await supabase.rpc(
    "set_establishment_publication_status",
    {
      target_establishment_id:
        establishmentId,

      target_status:
        status,
    },
  );

  if (error) {
    throw new Error(
      `Could not update establishment publication status: ${error.message}`,
    );
  }

  if (
    updatedStatus !== "draft" &&
    updatedStatus !== "published"
  ) {
    throw new Error(
      "Could not update establishment publication status: an invalid status was returned.",
    );
  }

  return updatedStatus;
}

export async function getEstablishmentDeletionManifest(
  establishmentId: string,
): Promise<EstablishmentDeletionManifest> {
  const supabase =
    await createClient();

  const {
    data,
    error,
  } = await supabase.rpc(
    "get_establishment_deletion_manifest",
    {
      target_establishment_id:
        establishmentId,
    },
  );

  if (error) {
    throw new Error(
      `Could not load deletion manifest: ${error.message}`,
    );
  }

  return data as EstablishmentDeletionManifest;
}

export async function deleteEstablishmentById(
  establishmentId: string,
  confirmationName: string,
): Promise<void> {
  const supabase =
    await createClient();

  const { error } =
    await supabase.rpc(
      "delete_establishment",
      {
        target_establishment_id:
          establishmentId,

        confirmation_name:
          confirmationName,
      },
    );

  if (error) {
    throw new Error(
      `Could not delete establishment: ${error.message}`,
    );
  }
}