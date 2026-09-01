export type BusinessFlyerStatus = "draft" | "published" | "archived";
export type BusinessFlyerTemplate = "classic" | "offers" | "minimal";

export type BusinessFlyer = {
  id: string;
  establishmentId: string;
  title: string;
  startsAt: string | null;
  endsAt: string | null;
  status: BusinessFlyerStatus;
  templateKey: BusinessFlyerTemplate;
  itemCount: number;
  createdAt: string;
  updatedAt: string;
};

export type BusinessFlyerItem = {
  id: string;
  catalogItemId: string;
  name: string;
  imageUrl: string | null;
  regularPrice: number | null;
  offerPrice: number | null;
  displayOrder: number;
};

export type BusinessFlyerDetail = BusinessFlyer & {
  items: BusinessFlyerItem[];
};
