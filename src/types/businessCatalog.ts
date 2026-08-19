export type BusinessCatalogItem = {
  id: string;
  establishmentId: string;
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
  name: string;
  description?: string;
  price?: number;
  currencyCode: string;
  isActive: boolean;
  displayOrder: number;
};
