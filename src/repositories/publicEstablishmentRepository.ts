import { createClient } from "@/lib/supabase/server";
import { ESTABLISHMENT_IMAGE_BUCKET } from "@/constants/establishmentImages";
type AccommodationRow = {
  price_per_night: number | null;
  currency_code: string;
  capacity: number;
  bedrooms: number;
  bathrooms: number;
  distance_to_beach_meters: number | null;
  has_garage: boolean;
  allows_pets: boolean;
  is_available: boolean;
  accommodation_amenities: {
    amenities: {
      id: string;
      name: string;
      slug: string;
      icon_name: string | null;
      category: string | null;
      display_order: number;
    };
  }[];
};

type PublicEstablishmentRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  whatsapp: string | null;
  cities: {
    name: string;
    slug: string;
  };
  categories: {
    name: string;
    slug: string;
  };
  accommodations: AccommodationRow | null;
};

type EstablishmentImageRow = {
  id: string;
  storage_path: string;
  alt_text: string | null;
  display_order: number;
  is_cover: boolean;
};

export type PublicEstablishmentImage = {
  id: string;
  publicUrl: string;
  altText: string | null;
  displayOrder: number;
  isCover: boolean;
};

export type PublicAmenity = {
  id: string;
  name: string;
  slug: string;
  iconName: string | null;
  category: string | null;
  displayOrder: number;
};

export type PublicAccommodationDetails = {
  pricePerNight: number | null;
  currencyCode: string;
  capacity: number;
  bedrooms: number;
  bathrooms: number;
  distanceToBeach: number | null;
  hasGarage: boolean;
  allowsPets: boolean;
  isAvailable: boolean;
  amenities: PublicAmenity[];
};

export type PublicEstablishment = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  whatsapp: string | null;
  cityName: string;
  citySlug: string;
  categoryName: string;
  categorySlug: string;
  accommodation: PublicAccommodationDetails | null;
  images: PublicEstablishmentImage[];
};

export async function findPublicEstablishmentBySlug(
  slug: string,
): Promise<PublicEstablishment | null> {
  const supabase = await createClient();

  const {
    data: establishment,
    error: establishmentError,
  } = await supabase
    .from("establishments")
    .select(`
      id,
      slug,
      name,
      description,
      whatsapp,
      cities!inner (
        name,
        slug
      ),
      categories!inner (
        name,
        slug
      ),
      accommodations (
        price_per_night,
        currency_code,
        capacity,
        bedrooms,
        bathrooms,
        distance_to_beach_meters,
        has_garage,
        allows_pets,
        is_available,
          accommodation_amenities (
          amenities!inner (
            id,
            name,
            slug,
            icon_name,
            category,
            display_order
          )
        )
      )
    `)
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle()
    .overrideTypes<
      PublicEstablishmentRow | null,
      { merge: false }
    >();

  if (establishmentError) {
    throw new Error(
      `Could not load public establishment: ${establishmentError.message}`,
    );
  }

  if (!establishment) {
    return null;
  }

  const { data: images, error: imagesError } =
    await supabase
      .from("establishment_images")
      .select(`
        id,
        storage_path,
        alt_text,
        display_order,
        is_cover
      `)
      .eq(
        "establishment_id",
        establishment.id,
      )
      .order("is_cover", {
        ascending: false,
      })
      .order("display_order", {
        ascending: true,
      })
      .overrideTypes<
        EstablishmentImageRow[],
        { merge: false }
      >();

  if (imagesError) {
    throw new Error(
      `Could not load public establishment images: ${imagesError.message}`,
    );
  }

  const accommodation =
    establishment.accommodations;

  return {
    id: establishment.id,
    slug: establishment.slug,
    name: establishment.name,
    description: establishment.description,
    whatsapp: establishment.whatsapp,
    cityName: establishment.cities.name,
    citySlug: establishment.cities.slug,
    categoryName:
      establishment.categories.name,
    categorySlug:
      establishment.categories.slug,

    accommodation: accommodation
      ? {
          pricePerNight:
            accommodation.price_per_night,
          currencyCode:
            accommodation.currency_code,
          capacity: accommodation.capacity,
          bedrooms: accommodation.bedrooms,
          bathrooms: accommodation.bathrooms,
          distanceToBeach:
            accommodation.distance_to_beach_meters,
          hasGarage:
            accommodation.has_garage,
          allowsPets:
            accommodation.allows_pets,
          isAvailable:
            accommodation.is_available,
                      amenities:
            accommodation
              .accommodation_amenities
              .map((item) => ({
                id: item.amenities.id,
                name: item.amenities.name,
                slug: item.amenities.slug,
                iconName:
                  item.amenities.icon_name,
                category:
                  item.amenities.category,
                displayOrder:
                  item.amenities.display_order,
              }))
              .sort(
                (firstAmenity, secondAmenity) =>
                  firstAmenity.displayOrder -
                  secondAmenity.displayOrder,
              ),
        }
      : null,

    images: (images ?? []).map((image) => {
      const { data: publicUrlData } =
        supabase.storage
          .from(ESTABLISHMENT_IMAGE_BUCKET)
          .getPublicUrl(image.storage_path);

      return {
        id: image.id,
        publicUrl: publicUrlData.publicUrl,
        altText: image.alt_text,
        displayOrder: image.display_order,
        isCover: image.is_cover,
      };
    }),
  };
}