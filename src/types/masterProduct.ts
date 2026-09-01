export type MasterProduct = {
  id: string;
  name: string;
  normalizedName: string;
  brand: string | null;
  presentation: string | null;
  description: string | null;
  category: string | null;
  imagePath: string | null;
  imageUrl: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

export type MasterProductInput = {
  name: string;
  brand?: string;
  presentation?: string;
  description?: string;
  category?: string;
};
