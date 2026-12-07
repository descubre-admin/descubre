import {
  BedDouble,
  Building2,
  Store,
  Wrench,
  type LucideIcon,
} from "lucide-react";

export type PricingPlanColor = "gray" | "blue" | "purple" | "green";
export type BillingPeriod = "monthly" | "annual";
export type PricingPlanId =
  | "accommodation-individual"
  | "accommodation-professional"
  | "business"
  | "services";

export type EstablishmentCategory =
  | "accommodations"
  | "businesses"
  | "services";

export type PricingPlan = {
  id: PricingPlanId;
  title: string;
  description: string;
  monthlyPrice: string;
  annualPrice: string;
  annualSavings: string;
  spaces: string;
  color: PricingPlanColor;
  highlighted?: boolean;
  icon: LucideIcon;
  features: string[];
  allowedCategory: EstablishmentCategory;
  maxEstablishments: number;
};

export const pricingPlans: PricingPlan[] = [
  {
    id: "accommodation-individual",
    title: "Alojamiento Individual",
    description: "Ideal para propietarios que quieren publicar un único alojamiento en Descubre.",
    monthlyPrice: "$7.000",
    annualPrice: "$70.000",
    annualSavings: "$14.000",
    spaces: "1 alojamiento",
    color: "gray",
    icon: BedDouble,
    allowedCategory: "accommodations",
    maxEstablishments: 1,
    features: [
      "1 alojamiento publicado",
      "Perfil público del alojamiento",
      "Ubicación en el mapa",
      "Promociones y disponibilidad",
    ],
  },
  {
    id: "accommodation-professional",
    title: "Alojamiento Profesional",
    description: "Para propietarios o administradores que manejan varios alojamientos.",
    monthlyPrice: "$12.000",
    annualPrice: "$120.000",
    annualSavings: "$24.000",
    spaces: "Hasta 5 alojamientos",
    color: "blue",
    highlighted: true,
    icon: Building2,
    allowedCategory: "accommodations",
    maxEstablishments: 5,
    features: [
      "Hasta 5 alojamientos",
      "Administración desde una cuenta",
      "Ubicación en el mapa",
      "Promociones y disponibilidad",
    ],
  },
  {
    id: "business",
    title: "Negocios",
    description: "Para comercios que quieren ganar visibilidad y llegar a turistas y residentes.",
    monthlyPrice: "$6.000",
    annualPrice: "$100.000",
    annualSavings: "",
    spaces: "1 negocio",
    color: "purple",
    icon: Store,
    allowedCategory: "businesses",
    maxEstablishments: 1,
    features: [
      "1 negocio publicado",
      "Carta digital con QR",
      "Perfil público del negocio",
      "Ubicación y horarios",
      "Promociones ilimitadas",
    ],
  },
  {
    id: "services",
    title: "Servicios",
    description: "Para profesionales y prestadores de servicios que quieren aparecer en Descubre.",
    monthlyPrice: "$4.000",
    annualPrice: "$40.000",
    annualSavings: "$8.000",
    spaces: "1 servicio",
    color: "green",
    icon: Wrench,
    allowedCategory: "services",
    maxEstablishments: 1,
    features: [
      "1 servicio publicado",
      "Perfil público del servicio",
      "Datos de contacto",
      "Promociones ilimitadas",
    ],
  },
];


export function getPricingPlan(
  planId: string | undefined,
): PricingPlan | undefined {
  return pricingPlans.find((plan) => plan.id === planId);
}

export function isBillingPeriod(
  value: string | undefined,
): value is BillingPeriod {
  return value === "monthly" || value === "annual";
}
