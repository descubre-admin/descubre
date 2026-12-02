export type PromotionStatus =
  | "draft"
  | "scheduled"
  | "active"
  | "paused"
  | "expired";

export type Promotion = {
  id: string;
  establishmentId: string;
  title: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  termsAndConditions: string | null;
  status: PromotionStatus;
  startsAt: string | null;
  endsAt: string | null;
  originalPrice: number | null;
  promotionalPrice: number | null;
  currencyCode: string;
  discountPercentage: number | null;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
};


export type ManagedPromotion = Promotion & {
  establishmentName: string;
  coverImageUrl?: string | null;
  establishmentSlug: string;
  establishmentCategoryName: string;
  establishmentCategorySlug: string;
  cityName: string;
  citySlug: string;
  imageUrl: string | null;
  imageAlt: string | null;
};

export type PublicPromotionListing = {
  id: string;
  establishmentId: string;
  title: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  termsAndConditions: string | null;
  status: PromotionStatus;
  startsAt: string | null;
  endsAt: string | null;
  originalPrice: number | null;
  promotionalPrice: number | null;
  currencyCode: string;
  discountPercentage: number | null;
  isFeatured: boolean;
  createdAt: string;

  businessName: string;
  businessSlug: string;
  businessDescription: string | null;
  businessAddress: string | null;
  businessWhatsapp: string | null;

  cityName: string;
  citySlug: string;

  categoryName: string;
  categorySlug: string;

  imageUrl: string | null;
  imageAlt: string | null;

  coverImageUrl: string | null;
  coverImageAlt: string;
};

export type CreatePromotionInput = {
  establishmentId: string;
  title: string;
  slug: string;
  shortDescription?: string;
  description?: string;
  termsAndConditions?: string;
  status?: PromotionStatus;
  startsAt?: string;
  endsAt?: string;
  originalPrice?: number;
  promotionalPrice?: number;
  currencyCode?: string;
  discountPercentage?: number;
  isFeatured?: boolean;
};

export type UpdatePromotionInput = {
  id: string;
  expectedUpdatedAt: string;
  title: string;
  slug: string;
  shortDescription?: string;
  description?: string;
  termsAndConditions?: string;
  status: PromotionStatus;
  startsAt?: string;
  endsAt?: string;
  originalPrice?: number;
  promotionalPrice?: number;
  currencyCode: string;
  discountPercentage?: number;
  isFeatured: boolean;
};