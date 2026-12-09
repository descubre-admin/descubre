import { ESTABLISHMENT_IMAGE_BUCKET } from "@/constants/establishmentImages";
import { createPublicClient } from "@/lib/supabase/public";

import type { AccommodationListing } from "@/types/accommodationListing";

type AmenityRow = {
  id: string;
  name: string;
  slug: string;
};

type AccommodationAmenityRow = {
  amenities: AmenityRow | AmenityRow[] | null;
};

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
  accommodation_amenities: AccommodationAmenityRow[];
};

type EstablishmentImageRow = {
  storage_path: string;
  alt_text: string | null;
  display_order: number;
  is_cover: boolean;
};

type AccommodationUnitSummaryRow = {
  id: string;
  establishment_id: string;
  capacity: number;
  price_per_night: number | null;
  is_available: boolean;
};

type PublicUnitBlockedPeriodRow = {
  unit_id: string;
  start_date: string;
  end_date: string;
};

type PublicBlockedPeriodRow = {
  accommodation_id: string;
  start_date: string;
  end_date: string;
};

type EstablishmentRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  whatsapp: string | null;
  accommodations:
    | AccommodationRow
    | AccommodationRow[];
  establishment_images: EstablishmentImageRow[];
  cities: {
    slug: string;
  };
};

export async function findPublishedAccommodationsByCity(
  citySlug: string,
): Promise<AccommodationListing[]> {
  const supabase = createPublicClient();

  const { data, error } = await supabase
    .from("establishments")
    .select(`
      id,
      slug,
      name,
      description,
      address,
      latitude,
      longitude,
      whatsapp,
      accommodations!inner (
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
          amenities (
            id,
            name,
            slug
          )
        )
      ),
      establishment_images (
        storage_path,
        alt_text,
        display_order,
        is_cover
      ),
      cities!inner (
        slug
      )
    `)
    .eq("cities.slug", citySlug)
    .eq("status", "published")
    .eq("cities.is_active", true)
    .eq("cities.is_public", true)
    .order("created_at", {
      ascending: false,
    })
    .overrideTypes<
      EstablishmentRow[],
      { merge: false }
    >();

  if (error) {
    throw new Error(
      `Could not load published accommodations: ${error.message}`,
    );
  }

  const establishmentIds = (data ?? []).map(
    (establishment) => establishment.id,
  );

  const blockedPeriodsByAccommodationId = await findPublicBlockedPeriodsByAccommodation(establishmentIds);
  const unitsByEstablishmentId = new Map<
    string,
    AccommodationUnitSummaryRow[]
  >();
  const blockedPeriodsByUnitId = new Map<
    string,
    Array<{ startDate: string; endDate: string }>
  >();

  if (establishmentIds.length > 0) {
    const { data: units, error: unitsError } = await supabase
      .from("accommodation_units")
      .select("id, establishment_id, capacity, price_per_night, is_available")
      .in("establishment_id", establishmentIds)
      .returns<AccommodationUnitSummaryRow[]>();

    if (unitsError) {
      throw new Error(
        `Could not load accommodation unit summaries: ${unitsError.message}`,
      );
    }

    for (const unit of units ?? []) {
      const currentUnits =
        unitsByEstablishmentId.get(unit.establishment_id) ?? [];
      currentUnits.push(unit);
      unitsByEstablishmentId.set(unit.establishment_id, currentUnits);
    }

    const unitIds = (units ?? []).map((unit) => unit.id);
    if (unitIds.length > 0) {
      const { data: unitBlockedPeriods, error: unitBlockedPeriodsError } = await supabase
        .from("accommodation_unit_blocked_periods")
        .select("unit_id, start_date, end_date")
        .in("unit_id", unitIds)
        .returns<PublicUnitBlockedPeriodRow[]>();

      if (unitBlockedPeriodsError) {
        throw new Error(
          `Could not load public accommodation unit availability: ${unitBlockedPeriodsError.message}`,
        );
      }

      for (const period of unitBlockedPeriods ?? []) {
        const currentPeriods = blockedPeriodsByUnitId.get(period.unit_id) ?? [];
        currentPeriods.push({ startDate: period.start_date, endDate: period.end_date });
        blockedPeriodsByUnitId.set(period.unit_id, currentPeriods);
      }
    }
  }

  return (data ?? [])
    .map<AccommodationListing | null>((establishment) => {
      const accommodation = Array.isArray(
        establishment.accommodations,
      )
        ? establishment.accommodations[0]
        : establishment.accommodations;

      if (!accommodation) {
        return null;
      }

      const orderedImages = [
        ...(establishment.establishment_images ?? []),
      ].sort((firstImage, secondImage) => {
        const coverDifference =
          Number(secondImage.is_cover) -
          Number(firstImage.is_cover);

        if (coverDifference !== 0) {
          return coverDifference;
        }

        return (
          firstImage.display_order -
          secondImage.display_order
        );
      });

      const coverImage =
        orderedImages[0] ?? null;

      const coverImageUrl = coverImage
        ? supabase.storage
            .from(
              ESTABLISHMENT_IMAGE_BUCKET,
            )
            .getPublicUrl(
              coverImage.storage_path,
            ).data.publicUrl
        : null;

      const galleryImages = orderedImages.map((image) => ({
        url: supabase.storage
          .from(ESTABLISHMENT_IMAGE_BUCKET)
          .getPublicUrl(image.storage_path).data.publicUrl,
        alt: image.alt_text ?? establishment.name,
      }));

      const units =
        unitsByEstablishmentId.get(establishment.id) ?? [];
      const availableUnits = units.filter(
        (unit) => unit.is_available,
      );
      const unitPrices = availableUnits
        .map((unit) => unit.price_per_night)
        .filter((price): price is number => price !== null);

      const amenities = (
        accommodation.accommodation_amenities ??
        []
      ).flatMap((item) => {
        if (!item.amenities) {
          return [];
        }

        return Array.isArray(
          item.amenities,
        )
          ? item.amenities
          : [item.amenities];
      });

      return {
        id: establishment.id,
        slug: establishment.slug,
        citySlug:
          establishment.cities.slug,
        name: establishment.name,
        description:
          establishment.description,
        address: establishment.address,
        latitude: establishment.latitude,
        longitude: establishment.longitude,
        whatsapp:
          establishment.whatsapp,
        pricePerNight:
          accommodation.price_per_night,
        currencyCode:
          accommodation.currency_code,
        capacity:
          accommodation.capacity,
        bedrooms:
          accommodation.bedrooms,
        bathrooms:
          accommodation.bathrooms,
        distanceToBeach:
          accommodation.distance_to_beach_meters,
        hasGarage:
          accommodation.has_garage,
        allowsPets:
          accommodation.allows_pets,
        isAvailable:
          accommodation.is_available,
        unitCount: units.length,
        maxUnitCapacity:
          units.length > 0
            ? Math.max(...units.map((unit) => unit.capacity))
            : null,
        minUnitPricePerNight:
          unitPrices.length > 0 ? Math.min(...unitPrices) : null,
        blockedPeriods:
          blockedPeriodsByAccommodationId.get(
            establishment.id,
          ) ?? [],
        units: units.map((unit) => ({
          id: unit.id,
          capacity: unit.capacity,
          pricePerNight: unit.price_per_night,
          isAvailable: unit.is_available,
          blockedPeriods: blockedPeriodsByUnitId.get(unit.id) ?? [],
        })),
        coverImageUrl,
        coverImageAlt:
          coverImage?.alt_text ??
          establishment.name,
        galleryImages,
        amenities,
      };
    })
    .filter(
      (
        accommodation,
      ): accommodation is AccommodationListing =>
        accommodation !== null,
    );
}

export async function findPublicBlockedPeriodsByAccommodation(
  establishmentIds: string[],
) {
  const blockedPeriodsByAccommodationId = new Map<
    string,
    Array<{ startDate: string; endDate: string }>
  >();
  if (establishmentIds.length === 0) return blockedPeriodsByAccommodationId;

  const supabase = createPublicClient();
  const { data: blockedPeriods, error: blockedPeriodsError } =
    await supabase
      .from("public_accommodation_blocked_periods")
      .select("accommodation_id, start_date, end_date")
      .in("accommodation_id", establishmentIds)
      .returns<PublicBlockedPeriodRow[]>();

  if (blockedPeriodsError) {
    throw new Error(
      `Could not load public accommodation availability: ${blockedPeriodsError.message}`,
    );
  }

  for (const period of blockedPeriods ?? []) {
    const currentPeriods =
      blockedPeriodsByAccommodationId.get(
        period.accommodation_id,
      ) ?? [];

    currentPeriods.push({
      startDate: period.start_date,
      endDate: period.end_date,
    });

    blockedPeriodsByAccommodationId.set(
      period.accommodation_id,
      currentPeriods,
    );
  }

  return blockedPeriodsByAccommodationId;
}
