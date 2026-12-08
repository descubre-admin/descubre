import { ESTABLISHMENT_IMAGE_BUCKET } from "@/constants/establishmentImages";
import { createPublicClient } from "@/lib/supabase/public";
import type { BusinessHourPeriod } from "@/types/businessHours";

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
  accommodation_mode: "individual" | "complex";
  slug: string;
  name: string;
  description: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  whatsapp: string | null;
  instagram_url: string | null;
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
  establishment_id: string;
  storage_path: string;
  alt_text: string | null;
  display_order: number;
  is_cover: boolean;
};

type PublicAccommodationAmenityRow = {
  id: string;
  name: string;
  slug: string;
  icon_name: string | null;
  category: string | null;
  display_order: number;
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

export type PublicRubric = {
  id: string;
  name: string;
  slug: string;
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

export type PublicEstablishmentHost = {
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
};

export type PublicServiceDetails = {
  serviceCategory: string | null; coverageArea: string | null; serviceMode: string; priceLabel: string | null; yearsExperience: number | null; specialties: string[]; features: string[]; emergencyService: boolean; availableToday: boolean;
};

export type PublicAccommodationUnitBlockedPeriod = {
  startDate: string;
  endDate: string;
};

export type PublicAccommodationUnit = {
  id: string;
  name: string;
  unitType: string;
  description: string | null;
  pricePerNight: number | null;
  currencyCode: string;
  capacity: number;
  bedrooms: number;
  bathrooms: number;
  minimumNights: number;
  hasGarage: boolean;
  allowsPets: boolean;
  isAvailable: boolean;
  images: PublicEstablishmentImage[];
  amenities: PublicAmenity[];
  blockedPeriods: PublicAccommodationUnitBlockedPeriod[];
};

export type PublicEstablishment = {
  id: string;
  accommodationMode: "individual" | "complex";
  units: PublicAccommodationUnit[];
  slug: string;
  name: string;
  description: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  whatsapp: string | null;
  instagramUrl: string | null;
  cityName: string;
  citySlug: string;
  categoryName: string;
  categorySlug: string;
  accommodation: PublicAccommodationDetails | null;
  rubrics: PublicRubric[];
  images: PublicEstablishmentImage[];
  businessHours: BusinessHourPeriod[];
  host: PublicEstablishmentHost | null;
  serviceDetails?: PublicServiceDetails | null;
};

const PUBLIC_ESTABLISHMENT_SELECT = `
  id,
  accommodation_mode,
  slug,
  name,
  description,
  address,
  latitude,
  longitude,
  whatsapp,
  instagram_url,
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
`;

function mapAccommodation(
  accommodation: AccommodationRow | null,
): PublicAccommodationDetails | null {
  if (!accommodation) {
    return null;
  }

  return {
    pricePerNight: accommodation.price_per_night,
    currencyCode: accommodation.currency_code,
    capacity: accommodation.capacity,
    bedrooms: accommodation.bedrooms,
    bathrooms: accommodation.bathrooms,
    distanceToBeach:
      accommodation.distance_to_beach_meters,
    hasGarage: accommodation.has_garage,
    allowsPets: accommodation.allows_pets,
    isAvailable: accommodation.is_available,
    amenities: accommodation.accommodation_amenities
      .map((item) => ({
        id: item.amenities.id,
        name: item.amenities.name,
        slug: item.amenities.slug,
        iconName: item.amenities.icon_name,
        category: item.amenities.category,
        displayOrder:
          item.amenities.display_order,
      }))
      .sort(
        (firstAmenity, secondAmenity) =>
          firstAmenity.displayOrder -
          secondAmenity.displayOrder,
      ),
  };
}

function mapImages(
  supabase: Awaited<
    ReturnType<typeof createPublicClient>
  >,
  images: EstablishmentImageRow[],
): PublicEstablishmentImage[] {
  return images.map((image) => {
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
  });
}

function mapPublicEstablishment(
  supabase: Awaited<
    ReturnType<typeof createPublicClient>
  >,
  establishment: PublicEstablishmentRow,
  images: EstablishmentImageRow[],
): PublicEstablishment {
  return {
    id: establishment.id,
    accommodationMode: establishment.accommodation_mode ?? "individual",
    units: [],
    slug: establishment.slug,
    name: establishment.name,
    description: establishment.description,
    address: establishment.address,
    latitude: establishment.latitude,
    longitude: establishment.longitude,
    whatsapp: establishment.whatsapp,
    instagramUrl:
      establishment.instagram_url,
    cityName: establishment.cities.name,
    citySlug: establishment.cities.slug,
    categoryName:
      establishment.categories.name,
    categorySlug:
      establishment.categories.slug,
    accommodation: mapAccommodation(
      establishment.accommodations,
    ),
    rubrics: [],
    images: mapImages(
      supabase,
      images,
    ),
    businessHours: [],
    host: null,
  };
}

export async function findPublicEstablishmentByCityAndSlug(
  citySlug: string,
  slug: string,
): Promise<PublicEstablishment | null> {
  const supabase = createPublicClient();

  const {
    data: establishment,
    error: establishmentError,
  } = await supabase
    .from("establishments")
    .select(PUBLIC_ESTABLISHMENT_SELECT)
    .eq("cities.slug", citySlug)
    .eq("slug", slug)
    .eq("status", "published")
    .eq("cities.is_active", true)
    .eq("cities.is_public", true)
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

  const {
    data: amenityRows,
    error: amenitiesError,
  } = await supabase
    .rpc("get_public_accommodation_amenities", {
      target_establishment_id: establishment.id,
    })
    .overrideTypes<
      PublicAccommodationAmenityRow[],
      { merge: false }
    >();

  if (amenitiesError) {
    console.error(
      `Could not load public accommodation amenities: ${amenitiesError.message}`,
    );
  }

  const normalizedAmenityRows: PublicAccommodationAmenityRow[] =
    Array.isArray(amenityRows)
      ? amenityRows
      : [];

  const publicAmenities: PublicAmenity[] = normalizedAmenityRows
    .map((amenity: PublicAccommodationAmenityRow) => ({
      id: amenity.id,
      name: amenity.name,
      slug: amenity.slug,
      iconName: amenity.icon_name,
      category: amenity.category,
      displayOrder: amenity.display_order,
    }))
    .sort(
      (
        firstAmenity: PublicAmenity,
        secondAmenity: PublicAmenity,
      ) =>
        firstAmenity.displayOrder -
        secondAmenity.displayOrder,
    );

  const {
    data: images,
    error: imagesError,
  } = await supabase
    .from("establishment_images")
    .select(`
      id,
      establishment_id,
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

  const { data: hostRows, error: hostError } =
    await supabase
      .rpc("get_public_establishment_host", {
        target_establishment_id: establishment.id,
      })
      .overrideTypes<
        { first_name: string; last_name: string; avatar_path: string | null }[],
        { merge: false }
      >();

  if (hostError) {
    console.error(
      `Could not load public establishment host: ${hostError.message}`,
    );
  }

  const mappedEstablishment = mapPublicEstablishment(
    supabase,
    establishment,
    images ?? [],
  );

  if (mappedEstablishment.accommodation) {
    mappedEstablishment.accommodation.amenities = publicAmenities;
  }

  if (mappedEstablishment.accommodationMode === "complex") {
    const { data: unitRows, error: unitsError } = await supabase
      .from("accommodation_units")
      .select(`
        id, name, unit_type, description, price_per_night, currency_code, capacity, bedrooms, bathrooms, minimum_nights, has_garage, allows_pets, is_available, display_order,
        accommodation_unit_amenities (
          amenities ( id, name, slug, icon_name, category, display_order )
        )
      `)
      .eq("establishment_id", establishment.id)
      .order("display_order", { ascending: true });
    if (unitsError) throw new Error(`Could not load public accommodation units: ${unitsError.message}`);
    const unitIds = (unitRows ?? []).map((unit) => unit.id);
    const { data: unitImages, error: unitImagesError } = unitIds.length ? await supabase
      .from("accommodation_unit_images")
      .select("id, unit_id, storage_path, alt_text, display_order, is_cover")
      .in("unit_id", unitIds)
      .order("is_cover", { ascending: false })
      .order("display_order", { ascending: true }) : { data: [], error: null };
    if (unitImagesError) throw new Error(`Could not load unit images: ${unitImagesError.message}`);

    const { data: unitBlockedPeriods, error: unitBlockedPeriodsError } = unitIds.length ? await supabase
      .from("accommodation_unit_blocked_periods")
      .select("unit_id, start_date, end_date")
      .in("unit_id", unitIds)
      .order("start_date", { ascending: true }) : { data: [], error: null };
    if (unitBlockedPeriodsError) {
      console.error(`Could not load unit availability: ${unitBlockedPeriodsError.message}`);
    }

    mappedEstablishment.units = (unitRows ?? []).map((unit) => ({
      id: unit.id, name: unit.name, unitType: unit.unit_type, description: unit.description,
      pricePerNight: unit.price_per_night === null ? null : Number(unit.price_per_night), currencyCode: unit.currency_code,
      capacity: unit.capacity, bedrooms: unit.bedrooms, bathrooms: unit.bathrooms, minimumNights: unit.minimum_nights,
      hasGarage: unit.has_garage, allowsPets: unit.allows_pets, isAvailable: unit.is_available,
      images: (unitImages ?? []).filter((image) => image.unit_id === unit.id).map((image) => ({
        id: image.id, publicUrl: supabase.storage.from(ESTABLISHMENT_IMAGE_BUCKET).getPublicUrl(image.storage_path).data.publicUrl,
        altText: image.alt_text, displayOrder: image.display_order, isCover: image.is_cover,
      })),
      amenities: (unit.accommodation_unit_amenities ?? [])
        .flatMap(({ amenities }) =>
          Array.isArray(amenities) ? amenities : amenities ? [amenities] : [],
        )
        .map((amenity) => ({
          id: amenity.id,
          name: amenity.name,
          slug: amenity.slug,
          iconName: amenity.icon_name,
          category: amenity.category,
          displayOrder: amenity.display_order,
        }))
        .sort((a: PublicAmenity, b: PublicAmenity) => a.displayOrder - b.displayOrder),
      blockedPeriods: (unitBlockedPeriods ?? []).filter((period) => period.unit_id === unit.id).map((period) => ({
        startDate: period.start_date,
        endDate: period.end_date,
      })),
    }));
  }

  const host = Array.isArray(hostRows) ? hostRows[0] : undefined;

  return {
    ...mappedEstablishment,
    host: host
      ? {
          firstName: host.first_name,
          lastName: host.last_name,
          avatarUrl: host.avatar_path
            ? supabase.storage
                .from("profile-images")
                .getPublicUrl(host.avatar_path).data.publicUrl
            : null,
        }
      : null,
  };
}

export async function findPublicEstablishmentsByIds(
  establishmentIds: string[],
): Promise<PublicEstablishment[]> {
  const uniqueEstablishmentIds = [
    ...new Set(establishmentIds),
  ];

  if (uniqueEstablishmentIds.length === 0) {
    return [];
  }

  const supabase = createPublicClient();

  const {
    data: establishments,
    error: establishmentsError,
  } = await supabase
    .from("establishments")
    .select(PUBLIC_ESTABLISHMENT_SELECT)
    .in("id", uniqueEstablishmentIds)
    .eq("status", "published")
    .eq("cities.is_active", true)
    .eq("cities.is_public", true)
    .overrideTypes<
      PublicEstablishmentRow[],
      { merge: false }
    >();

  if (establishmentsError) {
    throw new Error(
      `Could not load public establishments: ${establishmentsError.message}`,
    );
  }

  if (!establishments?.length) {
    return [];
  }

  const availableEstablishmentIds =
    establishments.map(
      (establishment) => establishment.id,
    );

  const {
    data: images,
    error: imagesError,
  } = await supabase
    .from("establishment_images")
    .select(`
      id,
      establishment_id,
      storage_path,
      alt_text,
      display_order,
      is_cover
    `)
    .in(
      "establishment_id",
      availableEstablishmentIds,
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

  const imagesByEstablishmentId = new Map<
    string,
    EstablishmentImageRow[]
  >();

  for (const image of images ?? []) {
    const establishmentImages =
      imagesByEstablishmentId.get(
        image.establishment_id,
      ) ?? [];

    establishmentImages.push(image);

    imagesByEstablishmentId.set(
      image.establishment_id,
      establishmentImages,
    );
  }

  const establishmentsById = new Map(
    establishments.map((establishment) => [
      establishment.id,
      mapPublicEstablishment(
        supabase,
        establishment,
        imagesByEstablishmentId.get(
          establishment.id,
        ) ?? [],
      ),
    ]),
  );

  return uniqueEstablishmentIds.flatMap(
    (establishmentId) => {
      const establishment =
        establishmentsById.get(
          establishmentId,
        );

      return establishment
        ? [establishment]
        : [];
    },
  );
}

export async function findPublishedBusinesses(
  citySlug: string,
): Promise<PublicEstablishment[]> {
  const supabase = createPublicClient();

  const {
    data: establishments,
    error: establishmentsError,
  } = await supabase
    .from("establishments")
    .select(PUBLIC_ESTABLISHMENT_SELECT)
    .eq("status", "published")
    .eq("cities.is_active", true)
    .eq("cities.is_public", true)
    .eq(
      "categories.slug",
      "businesses",
    )
    .eq("cities.slug", citySlug)
    .order("name", {
      ascending: true,
    })
    .overrideTypes<
      PublicEstablishmentRow[],
      { merge: false }
    >();

  if (establishmentsError) {
    throw new Error(
      `Could not load published businesses: ${establishmentsError.message}`,
    );
  }

  if (!establishments?.length) {
    return [];
  }

  const establishmentIds =
    establishments.map(
      (establishment) => establishment.id,
    );

  const {
    data: images,
    error: imagesError,
  } = await supabase
    .from("establishment_images")
    .select(`
      id,
      establishment_id,
      storage_path,
      alt_text,
      display_order,
      is_cover
    `)
    .in(
      "establishment_id",
      establishmentIds,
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
      `Could not load published business images: ${imagesError.message}`,
    );
  }

  const imagesByEstablishmentId = new Map<
    string,
    EstablishmentImageRow[]
  >();

  for (const image of images ?? []) {
    const establishmentImages =
      imagesByEstablishmentId.get(
        image.establishment_id,
      ) ?? [];

    establishmentImages.push(image);

    imagesByEstablishmentId.set(
      image.establishment_id,
      establishmentImages,
    );
  }

  return establishments.map(
    (establishment) =>
      mapPublicEstablishment(
        supabase,
        establishment,
        imagesByEstablishmentId.get(
          establishment.id,
        ) ?? [],
      ),
  );
}

export async function findPublishedServices(
  citySlug: string,
): Promise<PublicEstablishment[]> {
  const supabase = createPublicClient();

  const {
    data: establishments,
    error: establishmentsError,
  } = await supabase
    .from("establishments")
    .select(PUBLIC_ESTABLISHMENT_SELECT)
    .eq("status", "published")
    .eq("cities.is_active", true)
    .eq("cities.is_public", true)
    .eq(
      "categories.slug",
      "services",
    )
    .eq("cities.slug", citySlug)
    .order("name", {
      ascending: true,
    })
    .overrideTypes<
      PublicEstablishmentRow[],
      { merge: false }
    >();

  if (establishmentsError) {
    throw new Error(
      `Could not load published services: ${establishmentsError.message}`,
    );
  }

  if (!establishments?.length) {
    return [];
  }

  const establishmentIds =
    establishments.map(
      (establishment) => establishment.id,
    );

  const {
    data: images,
    error: imagesError,
  } = await supabase
    .from("establishment_images")
    .select(`
      id,
      establishment_id,
      storage_path,
      alt_text,
      display_order,
      is_cover
    `)
    .in(
      "establishment_id",
      establishmentIds,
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
      `Could not load published service images: ${imagesError.message}`,
    );
  }

  const imagesByEstablishmentId = new Map<
    string,
    EstablishmentImageRow[]
  >();

  for (const image of images ?? []) {
    const establishmentImages =
      imagesByEstablishmentId.get(
        image.establishment_id,
      ) ?? [];

    establishmentImages.push(image);

    imagesByEstablishmentId.set(
      image.establishment_id,
      establishmentImages,
    );
  }

  return establishments.map(
    (establishment) =>
      mapPublicEstablishment(
        supabase,
        establishment,
        imagesByEstablishmentId.get(
          establishment.id,
        ) ?? [],
      ),
  );
}
