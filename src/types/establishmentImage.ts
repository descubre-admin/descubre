export type EstablishmentImage = {
  id: string;
  establishmentId: string;
  storagePath: string;
  publicUrl: string;
  altText: string | null;
  displayOrder: number;
  isCover: boolean;
};