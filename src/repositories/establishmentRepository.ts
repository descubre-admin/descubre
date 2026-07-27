import { createClient } from "@/lib/supabase/server";

import type {
  EstablishmentStatus,
  ManagedEstablishment,
} from "@/types/managedEstablishment";

import type {
  CreateEstablishmentDraftData,
  UpdateEstablishmentDraftData,
} from "@/types/establishmentDraft";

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
    };
    categories: {
      name: string;
    };
  };
};

type CoverImageRow = {
  establishment_id: string;
  storage_path: string;
  alt_text: string | null;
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
            name
          ),
          categories!inner (
            name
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
        cityName:
          establishment.cities.name,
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

export async function insertEstablishmentDraft(
  input: CreateEstablishmentDraftData,
): Promise<string> {
  const supabase = await createClient();

  const { data: establishmentId, error } =
    await supabase.rpc(
      "create_establishment_draft",
      {
        establishment_name: input.name,
        establishment_slug: input.slug,
        establishment_city_id: input.cityId,
        establishment_category_id:
          input.categoryId,
        establishment_short_description:
          input.shortDescription,
        establishment_description:
          input.description,
        establishment_address: input.address,
        establishment_whatsapp:
          input.whatsapp,
        accommodation_price_per_night:
          input.accommodation.pricePerNight,
        accommodation_capacity:
          input.accommodation.capacity,
        accommodation_bedrooms:
          input.accommodation.bedrooms,
        accommodation_bathrooms:
          input.accommodation.bathrooms,
        accommodation_minimum_nights:
          input.accommodation.minimumNights,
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
      establishment_name: input.name,
      establishment_short_description:
        input.shortDescription,
      establishment_description:
        input.description,
      establishment_address: input.address,
      establishment_whatsapp:
        input.whatsapp,
      accommodation_price_per_night:
        input.accommodation.pricePerNight,
      accommodation_capacity:
        input.accommodation.capacity,
      accommodation_bedrooms:
        input.accommodation.bedrooms,
      accommodation_bathrooms:
        input.accommodation.bathrooms,
      accommodation_minimum_nights:
        input.accommodation.minimumNights,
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