import type { EstablishmentCategory } from "@/lib/pricing";

export type AccountCategoryPermission = {
  category: EstablishmentCategory;
  maxEstablishments: number;
};
