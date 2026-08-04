import {
  Leaf,
  Rocket,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

export type PricingPlanColor =
  | "gray"
  | "blue"
  | "purple";

export type PricingPlan = {
  id: string;
  title: string;
  description: string;
  price: string;
  spaces: string;
  spacesIncluded: number;
  color: PricingPlanColor;
  highlighted?: boolean;
  icon: LucideIcon;
  features: string[];
};

export const pricingPlans: PricingPlan[] = [
  {
    id: "free",
    title: "Gratis",
    description:
      "Ideal para comenzar y publicar tu primer negocio o alojamiento.",
    price: "$0",
    spaces: "1 espacio",
    spacesIncluded: 1,
    color: "gray",
    icon: Leaf,
    features: [
      "1 espacio",
      "Promociones ilimitadas",
      "Perfil público",
      "Estadísticas básicas",
    ],
  },
  {
    id: "starter",
    title: "Starter",
    description:
      "Pensado para pequeños emprendimientos que quieren seguir creciendo.",
    price: "$8.000",
    spaces: "Hasta 3 espacios",
    spacesIncluded: 3,
    color: "blue",
    highlighted: true,
    icon: Rocket,
    features: [
      "Hasta 3 espacios",
      "Promociones ilimitadas",
      "Programar promociones",
      "Estadísticas completas",
      "Mayor visibilidad",
    ],
  },
  {
    id: "professional",
    title: "Profesional",
    description:
      "Ideal para quienes administran varios espacios desde una sola cuenta.",
    price: "$15.000",
    spaces: "Hasta 10 espacios",
    spacesIncluded: 10,
    color: "purple",
    icon: Sparkles,
    features: [
      "Hasta 10 espacios",
      "Promociones ilimitadas",
      "Programar promociones",
      "Mayor visibilidad",
      "Estadísticas avanzadas",
      "Próximamente: campañas",
    ],
  },
];