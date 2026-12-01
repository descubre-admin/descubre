import menu from "@/data/crustaceoMenu.json";

import { defaultBusinessMenuDesign, type BusinessMenuDesign, type MenuBlock, type MenuCanvasZone } from "./businessMenuDesign";

export function isCrustaceoBusiness(name: string) {
  return /\bcrustaceo\s+cascarudo\b/i.test(name.normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
}

export function createCrustaceoMenuDesign(): BusinessMenuDesign {
  function text(id: string, value: string, x: number, y: number, width: number, size: number,
    color: string, zone: MenuCanvasZone = "cover"): MenuBlock {
    return { id, kind: "text", text: value, free: { zone, x, y, width, size, color } };
  }
  function image(id: string, alt: string, x: number, y: number, width: number,
    zone: MenuCanvasZone = "cover"): MenuBlock {
    return {
      id, kind: "image", alt, url: `/menu-assets/crustaceo/${id}.svg`, width: 100, height: 0, position: 50,
      free: { zone, x, y, width, size: 48, color: "#202f35" },
    };
  }
  const red = "#c83a30";
  const ink = "#202f35";
  return {
    ...defaultBusinessMenuDesign,
    skin: "crustaceo",
    title: "MENÚ",
    background: "#8bd7e4",
    coverColor: "#fffdf7",
    footerColor: "#fffdf7",
    foreground: ink,
    accent: red,
    canvasHeight: 57,
    footerHeight: 51,
    editorial: true,
    rays: true,
    appearance: "plain",
    photoStyle: "none",
    categories: menu.categories,
    blocks: [
      { id: "menu", kind: "menu" },
      image("gary", "Gary", 4, 50, 20),
      image("bob", "Bob Esponja", 95, 50, 20),
      image("medusa", "Medusa", 95, 15, 8),
      text("restaurant", "Crustáceo Cascarudo", 50, 18, 80, 62, red),
      text("heading", "MENÚ", 50, 49, 54, 120, red),
      text("subtitle", "Comidas · Pizzas · Mariscos · Bebidas", 50, 76, 93, 31, ink),
      text("address", "Calle 48 y 23 · Balneario Reta", 50, 87, 90, 31, ink),
      image("cangrejo", "Don Cangrejo", 33, 34, 18, "footer"),
      image("patricio", "Patricio", 67, 34, 18, "footer"),
      text("good-meal", "Buen provecho", 50, 64, 80, 62, red, "footer"),
      text("footer-address", "Crustáceo Cascarudo\nCalle 48 y 23 · Balneario Reta", 50, 82, 84, 32, ink, "footer"),
    ],
  };
}
