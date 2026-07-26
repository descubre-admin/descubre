import { createClient } from "@/lib/supabase/server";

type PublicEstablishmentRow = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  phone: string | null;
  whatsapp: string | null;
  address: string | null;
  status: "published";
  cities: {
    name: string;
  };
  categories: {
    name: string;
    slug: string;
  };
  accommodations:
    | {
        price_per_night: number | null;
        max_guests: number | null;
        bedrooms: number | null;
        bathrooms: number | null;
        parking: boolean | null;
        pets_allowed: boolean | null;
      }
    | null;
  establishment_images: {
    id: string;
    storage_path: string;
    alt_text: string | null;
    display_order: number;
    is_cover: boolean;
  }[];
};

export type PublicEstablishment = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  phone: string | null;
  whatsapp: string | null;
  address: string | null;
  cityName: string;
  categoryName: string;
  categorySlug: string;
  accommodation: {
    pricePerNight: number | null;
    maxGuests: number | null;
    bedrooms: number | null;
    bathrooms: number | null;
    parking: boolean | null;
    petsAllowed: boolean | null;
  } | null;
  images: {
    id: string;
    publicUrl: string;
    altText: string | null;
    displayOrder: number;
    isCover: boolean;
  }[];
};

export async function findPublicEstablishmentBySlug(
  slug: string,
): Promise<PublicEstablishment | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("establishments")
    .select(`
      id,
      name,
      slug,
      description,
      phone,
      whatsapp,
      address,
      status,
      cities!inner (
        name
      ),
      categories!inner (
        name,
        slug
      ),
      accommodations (
        price_per_night,
        max_guests,
        bedrooms,
        bathrooms,
        parking,
        pets_allowed
      ),
      establishment_images (
        id,
        storage_path,
        alt_text,
        display_order,
        is_cover
      )
    `)
    .eq("slug", slug)
    .eq("status", "published")
    .order("is_cover", {
      referencedTable: "establishment_images",
      ascending: false,
    })
    .order("display_order", {
      referencedTable: "establishment_images",
      ascending: true,
    })
    .maybeSingle()
    .overrideTypes<
      PublicEstablishmentRow | null,
      { merge: false }
    >();

  if (error) {
    throw new Error(
      `Could not load public establishment: ${error.message}`,
    );
  }

  if (!data) {
    return null;
  }

  return {
    id: data.id,
    name: data.name,
    slug: data.slug,
    description: data.description,
    phone: data.phone,
    whatsapp: data.whatsapp,
    address: data.address,
    cityName: data.cities.name,
    categoryName: data.categories.name,
    categorySlug: data.categories.slug,
    accommodation: data.accommodations
      ? {
          pricePerNight:
            data.accommodations.price_per_night,
          maxGuests:
            data.accommodations.max_guests,
          bedrooms:
            data.accommodations.bedrooms,
          bathrooms:
            data.accommodations.bathrooms,
          parking:
            data.accommodations.parking,
          petsAllowed:
            data.accommodations.pets_allowed,
        }
      : null,
    images: data.establishment_images.map(
      (image) => {
        const { data: publicUrlData } =
          supabase.storage
            .from("establishment-images")
            .getPublicUrl(image.storage_path);

        return {
          id: image.id,
          publicUrl:
            publicUrlData.publicUrl,
          altText: image.alt_text,
          displayOrder:
            image.display_order,
          isCover: image.is_cover,
        };
      },
    ),
  };
}