import { GlobalSearchExplorer } from "@/components/search/GlobalSearchExplorer";
import { getPublishedAccommodations } from "@/services/accommodationService";
import { getPublicEstablishmentsByIds, getPublishedBusinesses, getPublishedServices } from "@/services/publicEstablishmentService";
import { getPublicPromotions } from "@/services/promotionService";

function coverImage(images: { publicUrl: string; isCover: boolean }[]) {
  return images.find((image) => image.isCover)?.publicUrl ?? images[0]?.publicUrl ?? null;
}

export async function LocalitySearch({ citySlug, localityName, province, initialQuery }: {
  citySlug: string;
  localityName: string;
  province: string;
  initialQuery: string;
}) {
  const [accommodations, businesses, services, promotions] =
    await Promise.all([
      getPublishedAccommodations(citySlug),
      getPublishedBusinesses(citySlug),
      getPublishedServices(citySlug),
      getPublicPromotions(citySlug),
    ]);

  const publicAccommodationDetails =
    await getPublicEstablishmentsByIds(
      accommodations.map((item) => item.id),
    );

  const accommodationRubricsById = new Map(
    publicAccommodationDetails.map((item) => [
      item.id,
      item.rubrics,
    ]),
  );

  return (
    <GlobalSearchExplorer
      initialQuery={initialQuery}
      localityName={localityName}
      accommodations={accommodations.map((item) => ({
        id: item.id,
        name: item.name,
        subtitle: item.description,
        href: `/${item.citySlug}/establishments/${item.slug}`,
        imageUrl: item.coverImageUrl,
        meta: item.address?.trim() || `${localityName}, ${province}`,
        badge: "Alojamiento",
        rubrics: accommodationRubricsById.get(item.id) ?? [],
      }))}
      businesses={businesses.map((item) => ({
        id: item.id,
        name: item.name,
        subtitle: item.description,
        href: `/${item.citySlug}/businesses/${item.slug}`,
        imageUrl: coverImage(item.images),
        meta: item.address?.trim() || item.cityName,
        badge: item.categoryName || "Comercio",
        rubrics: item.rubrics,
      }))}
      services={services.map((item) => ({
        id: item.id,
        name: item.name,
        subtitle: item.description,
        href: `/${item.citySlug}/services/${item.slug}`,
        imageUrl: coverImage(item.images),
        meta: item.serviceDetails?.coverageArea || item.cityName,
        badge: item.serviceDetails?.serviceCategory || "Servicio",
        rubrics: item.rubrics,
      }))}
      promotions={promotions.map((item) => ({
        id: item.id,
        name: item.title,
        subtitle: item.shortDescription || item.businessName,
        href: `/${item.citySlug}/promotions?search=${encodeURIComponent(item.title)}`,
        imageUrl: item.imageUrl || item.coverImageUrl,
        meta: item.businessName,
        badge: "Promoción",
        rubrics: [],
      }))}
    />
  );
}
