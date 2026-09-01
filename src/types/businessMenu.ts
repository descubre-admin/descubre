export type BusinessMenuItem = {
  id: string;
  establishmentId: string;
  category: string;
  name: string;
  description: string | null;
  price: number | null;
  imagePath: string | null;
  imageUrl: string | null;
  isAvailable: boolean;
  displayOrder: number;
};
