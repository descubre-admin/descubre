import { GlobalSearchExplorer } from "@/components/search/GlobalSearchExplorer";
import { getPublishedAccommodations } from "@/services/accommodationService";
import { getPublishedBusinesses, getPublishedServices } from "@/services/publicEstablishmentService";
import { getPublicPromotions } from "@/services/promotionService";

export const dynamic = "force-dynamic";

function coverImage(images: { publicUrl: string; isCover: boolean }[]) {
  return images.find((image) => image.isCover)?.publicUrl ?? images[0]?.publicUrl ?? null;
}

export default async function SearchPage() {
  const [accommodations, businesses, services, promotions] = await Promise.all([
    getPublishedAccommodations("reta"),
    getPublishedBusinesses("reta"),
    getPublishedServices("reta"),
    getPublicPromotions("reta"),
  ]);

  return (
    <GlobalSearchExplorer
      accommodations={accommodations.map((item) => ({
        id: item.id,
        name: item.name,
        subtitle: item.description,
        href: `/${item.citySlug}/establishments/${item.slug}`,
        imageUrl: item.coverImageUrl,
        meta: item.address?.trim() || "Reta, Buenos Aires",
        badge: "Alojamiento",
      }))}
      businesses={businesses.map((item) => ({
        id: item.id,
        name: item.name,
        subtitle: item.description,
        href: `/${item.citySlug}/businesses/${item.slug}`,
        imageUrl: coverImage(item.images),
        meta: item.address?.trim() || item.cityName,
        badge: item.categoryName || "Comercio",
      }))}
      services={services.map((item) => ({
        id: item.id,
        name: item.name,
        subtitle: item.description,
        href: `/${item.citySlug}/services/${item.slug}`,
        imageUrl: coverImage(item.images),
        meta: item.serviceDetails?.coverageArea || item.cityName,
        badge: item.serviceDetails?.serviceCategory || "Servicio",
      }))}
      promotions={promotions.map((item) => ({
        id: item.id,
        name: item.title,
        subtitle: item.shortDescription || item.businessName,
        href: `/${item.citySlug}/promotions?search=${encodeURIComponent(item.title)}`,
        imageUrl: item.imageUrl || item.coverImageUrl,
        meta: item.businessName,
        badge: "Promoción",
      }))}
    />
  );
}
