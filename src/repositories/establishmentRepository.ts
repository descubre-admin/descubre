import { createClient } from "@/lib/supabase/server";

import type {
  EstablishmentStatus,
  ManagedEstablishment,
} from "@/types/managedEstablishment";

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