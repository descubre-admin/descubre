export type EstablishmentStatus =
  | "draft"
  | "pending_review"
  | "rejected"
  | "published"
  | "paused"
  | "suspended";

export type ManagedEstablishment = {
  id: string;
  name: string;
  slug: string;
  status: EstablishmentStatus;
  categoryName: string;
  categorySlug: string;
  cityName: string;
  citySlug: string;
  memberRole: "owner" | "manager";
  updatedAt: string;
  coverImageUrl: string | null;
  coverImageAlt: string | null;
};