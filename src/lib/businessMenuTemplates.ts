import type { BusinessMenuDesign } from "./businessMenuDesign";

type TemplateStyle = Pick<BusinessMenuDesign, "background" | "foreground" | "accent" | "font" | "layout" | "appearance" | "headerAlign" | "photoStyle" | "footerHeight" | "footerColor">;

export const businessMenuTemplates = [
  { name: "Carta libre", detail: "Lienzos editables para la portada y el pie", style: { background: "#faf8f3", foreground: "#24332f", accent: "#176454", font: "sans", layout: "list", appearance: "lines", headerAlign: "center", photoStyle: "side", footerHeight: 32, footerColor: "#e5f1ec" } },
  { name: "Bistró", detail: "Crema y bordó, con lista clásica", style: { background: "#fcf5e9", foreground: "#36282a", accent: "#862e45", font: "serif", layout: "list", appearance: "lines", headerAlign: "center", photoStyle: "side" } },
  { name: "Bar nocturno", detail: "Negro y verde, con fotos grandes", style: { background: "#14191a", foreground: "#f1f5ec", accent: "#a8e06c", font: "sans", layout: "cards", appearance: "cards", headerAlign: "left", photoStyle: "wide" } },
  { name: "Parrilla", detail: "Tonos tierra y acento cobre", style: { background: "#2d221d", foreground: "#fff0d9", accent: "#ffb47d", font: "serif", layout: "list", appearance: "cards", headerAlign: "center", photoStyle: "side" } },
  { name: "Café de barrio", detail: "Arena y terracota, con tarjetas", style: { background: "#fff0df", foreground: "#442b25", accent: "#9e422d", font: "serif", layout: "cards", appearance: "cards", headerAlign: "left", photoStyle: "wide" } },
  { name: "Costa", detail: "Azul marino y celeste, con fotos", style: { background: "#eaf7f8", foreground: "#143945", accent: "#006c78", font: "sans", layout: "cards", appearance: "lines", headerAlign: "center", photoStyle: "wide" } },
  { name: "Pizzería", detail: "Rojo y crema, lista con fotos laterales", style: { background: "#fffaed", foreground: "#342820", accent: "#9e242a", font: "sans", layout: "list", appearance: "lines", headerAlign: "left", photoStyle: "side" } },
  { name: "Jardín", detail: "Verde suave y tarjetas con fotos", style: { background: "#edf3e6", foreground: "#21392c", accent: "#366448", font: "serif", layout: "cards", appearance: "cards", headerAlign: "center", photoStyle: "side" } },
  { name: "Minimal", detail: "Blanco y negro, enfocado en el texto", style: { background: "#ffffff", foreground: "#171717", accent: "#444444", font: "sans", layout: "list", appearance: "plain", headerAlign: "left", photoStyle: "none" } },
  { name: "Cervecería", detail: "Azul petróleo y ámbar, lista compacta", style: { background: "#102a35", foreground: "#f9f2e4", accent: "#ffd280", font: "mono", layout: "list", appearance: "lines", headerAlign: "left", photoStyle: "none" } },
  { name: "Panadería", detail: "Rosa y ciruela, cuadrícula de texto", style: { background: "#fcecf1", foreground: "#362439", accent: "#823553", font: "serif", layout: "cards", appearance: "plain", headerAlign: "center", photoStyle: "none" } },
] satisfies { name: string; detail: string; style: TemplateStyle }[];
