import {
  BedDouble,
  Store,
  Tags,
  Utensils,
} from "lucide-react";

import type { Category } from "@/types/category";

export const categories: Category[] = [
  {
    name: "Alojamientos",
    description: "Casas, departamentos, cabañas y lugares para hospedarte.",
    href: "/accommodations",
    icon: BedDouble,
  },
  {
    name: "Gastronomía",
    description: "Restaurantes, bares, cafeterías y opciones para comer.",
    href: "/gastronomy",
    icon: Utensils,
  },
  {
    name: "Comercios",
    description: "Encontrá productos, servicios y negocios locales.",
    href: "/businesses",
    icon: Store,
  },
  {
    name: "Promociones",
    description: "Descubrí ofertas y beneficios disponibles en Reta.",
    href: "/reta/promotions",
    icon: Tags,
  },
];