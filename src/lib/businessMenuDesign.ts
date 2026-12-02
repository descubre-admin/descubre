export type MenuCanvasZone = "cover" | "footer";

export type MenuPosition = { zone?: MenuCanvasZone; x: number; y: number; width: number; size: number; color: string };

export type MenuBlock =
  | { id: string; kind: "menu" }
  | { id: string; kind: "text"; text: string; x?: number; free?: MenuPosition }
  | { id: string; kind: "image"; placement?: "left" | "right"; free?: MenuPosition; x?: number; url: string; alt: string; width: number; height: number; position: number };

export type BusinessMenuDesign = {
  title: string;
  subtitle: string;
  background: string;
  foreground: string;
  accent: string;
  font: "sans" | "serif" | "mono";
  layout: "list" | "cards";
  textSize: number;
  appearance?: "plain" | "lines" | "cards";
  headerAlign?: "left" | "center";
  photoStyle?: "none" | "side" | "wide";
  skin?: "crustaceo";
  canvasHeight?: number;
  footerHeight?: number;
  footerColor?: string;
  footerBeforeMenu?: boolean;
  titleSize?: number;
  coverColor?: string;
  rays?: boolean;
  editorial?: boolean;
  categories: string[];
  blocks: MenuBlock[];
};

export const defaultBusinessMenuDesign: BusinessMenuDesign = {
  title: "",
  subtitle: "",
  background: "#fffaf1",
  foreground: "#173734",
  accent: "#175c55",
  font: "sans",
  layout: "list",
  textSize: 16,
  categories: [],
  blocks: [{ id: "menu", kind: "menu" }],
};

export const menuFonts = {
  sans: "system-ui, sans-serif",
  serif: "Georgia, serif",
  mono: "monospace",
};

export function orderMenuCategories(preferred: string[], categories: string[]) {
  return [...new Set([...preferred.filter((name) => categories.includes(name)), ...categories])];
}

export function validateMenuDesign(design: BusinessMenuDesign, imageBase: string) {
  const color = /^#[0-9a-f]{6}$/i;
  if (!design || typeof design.title !== "string" || design.title.length > 120
    || typeof design.subtitle !== "string" || design.subtitle.length > 300
    || ![design.background, design.foreground, design.accent].every((entry) => typeof entry === "string" && color.test(entry))
    || !["sans", "serif", "mono"].includes(design.font) || !["list", "cards"].includes(design.layout)
    || !Number.isInteger(design.textSize) || design.textSize < 14 || design.textSize > 22
    || (design.skin !== undefined && design.skin !== "crustaceo")
    || (design.appearance !== undefined && !["plain", "lines", "cards"].includes(design.appearance))
    || (design.headerAlign !== undefined && !["left", "center"].includes(design.headerAlign))
    || (design.photoStyle !== undefined && !["none", "side", "wide"].includes(design.photoStyle))
    || [design.canvasHeight, design.footerHeight].some((height) =>
      height !== undefined && (!Number.isInteger(height) || height < 25 || height > 150))
    || (design.footerColor !== undefined && (typeof design.footerColor !== "string" || !color.test(design.footerColor)))
    || (design.footerBeforeMenu !== undefined && typeof design.footerBeforeMenu !== "boolean")
    || (design.titleSize !== undefined && (!Number.isInteger(design.titleSize) || design.titleSize < 28 || design.titleSize > 124))
    || (design.coverColor !== undefined && (typeof design.coverColor !== "string" || !color.test(design.coverColor)))
    || (design.rays !== undefined && typeof design.rays !== "boolean")
    || (design.editorial !== undefined && typeof design.editorial !== "boolean")
    || !Array.isArray(design.categories) || design.categories.length > 200
    || !design.categories.every((name) => typeof name === "string" && name.length <= 80)
    || !Array.isArray(design.blocks) || design.blocks.length > 20) return false;

  const range = (value: number, low: number, high: number) => Number.isInteger(value) && value >= low && value <= high;
  const placements = design.blocks.flatMap((block) => block?.kind === "image" && block.placement ? [block.placement] : []);
  return new Set(placements).size === placements.length
    && design.blocks.filter((block) => block?.kind === "menu").length === 1
    && new Set(design.blocks.map((block) => block?.id)).size === design.blocks.length
    && design.blocks.every((block) => {
      if (!block || typeof block.id !== "string" || !/^[a-z0-9-]{1,40}$/i.test(block.id)) return false;
      if (block.kind === "menu") return true;
      if (block.free !== undefined) {
        const free = block.free;
        if (!free || (free.zone !== undefined && free.zone !== "cover" && free.zone !== "footer") || !range(free.x, 0, 100) || !range(free.y, 0, 100) || !range(free.width, 10, 100)
          || !range(free.size, 12, 120) || typeof free.color !== "string" || !color.test(free.color)) return false;
        if (block.kind === "image" && block.placement) return false;
      }
      if (block.x !== undefined && !range(block.x, 0, 100)) return false;
      if (block.kind === "text") return typeof block.text === "string" && block.text.length <= 500;
      return block.kind === "image" && (block.placement === undefined || ["left", "right"].includes(block.placement)) && typeof block.url === "string"
        && ((block.url.startsWith(imageBase) && /^[a-z0-9-]+\.[a-z0-9]+$/i.test(block.url.slice(imageBase.length)))
          || (design.skin === "crustaceo" && /^\/menu-assets\/crustaceo\/(gary|bob|medusa|cangrejo|patricio)\.svg$/.test(block.url)))
        && typeof block.alt === "string" && block.alt.length <= 120
        && range(block.width, 25, 100) && range(block.height, 0, 500) && range(block.position, 0, 100);
    });
}
