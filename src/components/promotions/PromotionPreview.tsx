import { PublicPromotionCard } from "@/components/promotions/PublicPromotionCard";
import type {
  PromotionStatus,
  PublicPromotionListing,
} from "@/types/promotion";

type PromotionPreviewEstablishment = {
  id: string;
  name: string;
  address: string | null;
  categoryName: string;
  categorySlug: string;
};

type PromotionPreviewProps = {
  establishment: PromotionPreviewEstablishment;
  title: string;
  shortDescription: string;
  description: string;
  originalPrice: string;
  promotionalPrice: string;
  currencyCode: string;
  startsAt: string;
  endsAt: string;
  status: PromotionStatus;
  isFeatured: boolean;
  imageUrl: string | null;
};

export function PromotionPreview({
  establishment,
  title,
  shortDescription,
  description,
  originalPrice,
  promotionalPrice,
  currencyCode,
  startsAt,
  endsAt,
  status,
  isFeatured,
  imageUrl,
}: PromotionPreviewProps) {
  const originalPriceNumber =
    parseOptionalNumber(originalPrice);

  const promotionalPriceNumber =
    parseOptionalNumber(promotionalPrice);

  const discountPercentage =
    calculateDiscountPercentage(
      originalPriceNumber,
      promotionalPriceNumber,
    );

  const previewTitle =
    title.trim() ||
    getDefaultTitle(
      establishment.categorySlug,
    );

  const previewPromotion: PublicPromotionListing = {
    id: "promotion-preview",
    establishmentId: establishment.id,

    title: previewTitle,
    slug: "promotion-preview",

    shortDescription:
      shortDescription.trim() || null,

    description:
      description.trim() || null,

    termsAndConditions: null,

    status,

    startsAt: startsAt || null,
    endsAt: endsAt || null,

    originalPrice:
      originalPriceNumber,

    promotionalPrice:
      promotionalPriceNumber,

    currencyCode,
    discountPercentage,

    isFeatured,
    menuIds: [],
    weekdays: [],
    dailyFrom: null,
    dailyUntil: null,

    createdAt: new Date().toISOString(),

    businessName:
      establishment.name,

    businessSlug:
      "promotion-preview",

    businessDescription: null,

    businessAddress:
      establishment.address,

    businessWhatsapp: null,

    cityName: "Balneario Reta",
    citySlug: "reta",

    categoryName:
      establishment.categoryName,

    categorySlug:
      establishment.categorySlug,

    imageUrl,

    imageAlt:
      imageUrl !== null
        ? previewTitle
        : null,

    coverImageUrl: null,
    coverImageAlt: previewTitle,
  };

  return (
    <div>
      <div
        className="pointer-events-none"
        aria-label="Vista previa de la promoción"
      >
        <PublicPromotionCard
          promotion={previewPromotion}
        />
      </div>

      <p className="mt-3 text-center text-xs leading-5 text-muted-foreground">
        Esta vista se actualiza mientras
        completás el formulario.
      </p>
    </div>
  );
}

function parseOptionalNumber(
  value: string,
): number | null {
  if (value.trim() === "") {
    return null;
  }

  const parsedValue = Number(value);

  if (
    !Number.isFinite(parsedValue) ||
    parsedValue < 0
  ) {
    return null;
  }

  return parsedValue;
}

function calculateDiscountPercentage(
  originalPrice: number | null,
  promotionalPrice: number | null,
): number | null {
  if (
    originalPrice === null ||
    promotionalPrice === null ||
    originalPrice <= 0 ||
    promotionalPrice >
      originalPrice
  ) {
    return null;
  }

  return Math.round(
    ((originalPrice -
      promotionalPrice) /
      originalPrice) *
      100,
  );
}

function getDefaultTitle(
  categorySlug: string,
): string {
  switch (categorySlug) {
    case "gastronomy":
      return "Nombre del menú o plato";

    case "accommodations":
      return "Beneficio para tu estadía";

    case "businesses":
      return "Título de la promoción";

    case "services":
      return "Beneficio o promoción del servicio";

    default:
      return "Título de la promoción";
  }
}