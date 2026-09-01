export type BusinessCatalogItem = {
  id: string;
  establishmentId: string;
  masterProductId: string | null;
  masterBrand: string | null;
  masterPresentation: string | null;
  category: string | null;
  categoryOverride: string | null;
  name: string;
  description: string | null;
  price: number | null;
  currencyCode: string;
  imagePath: string | null;
  imageUrl: string | null;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
};

export type BusinessCatalogItemInput = {
  establishmentId: string;
  masterProductId?: string | null;
  name: string;
  description?: string;
  categoryOverride?: string | null;
  price?: number;
  currencyCode: string;
  isActive: boolean;
  displayOrder: number;
};
