import type { BusinessMenu } from "@/types/businessMenus";

export const maxBusinessMenus = 6;
export const defaultMenuName = "Salón";
export const defaultMenuButtonLabel = "Comer en el salón";

const colors = ["#0D2B45", "#127D8B", "#7A4312", "#5B3A78", "#2F6338", "#8C2F39"];

export function menuColor(index: number) {
  return colors[index % colors.length];
}

export function publicMenuPath(establishmentId: string, menuId?: string) {
  return `/menu/${establishmentId}${menuId ? `?carta=${menuId}` : ""}`;
}

export function menuDashboardPath(establishmentId: string, menuId: string, section: "" | "/design" = "") {
  return `/dashboard/menu/${establishmentId}${section}${menuId === establishmentId ? "" : `?carta=${menuId}`}`;
}

/** Las cartas que ve el cliente: las visibles que ya tienen algo cargado. */
export function publicMenus(menus: BusinessMenu[]) {
  return menus.filter((menu) => menu.isVisible && menu.content !== "empty");
}

const takeaway = /llevar|rotiser|delivery|domicilio|retir|env[ií]o/i;

export function isTakeawayMenu(menu: Pick<BusinessMenu, "name" | "buttonLabel">) {
  return takeaway.test(`${menu.name} ${menu.buttonLabel}`);
}

export function adjustMenuPrice(price: number | null, percent: number) {
  if (price === null || !percent) return price;
  const adjusted = price * (1 + percent / 100);
  return adjusted >= 100 ? Math.round(adjusted / 10) * 10 : Math.round(adjusted * 100) / 100;
}
