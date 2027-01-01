import Link from "next/link";
import { ShoppingBag, Utensils } from "lucide-react";

import { isTakeawayMenu, menuColor, publicMenuPath } from "@/lib/businessMenus";
import type { BusinessMenu } from "@/types/businessMenus";

export function MenuChooser({ businessName, menus, promotionCounts }: {
  businessName: string;
  menus: BusinessMenu[];
  promotionCounts: number[];
}) {
  return <section className="mx-auto flex min-h-screen max-w-md flex-col px-5 pb-8 pt-16">
    <h1 className="break-words text-4xl font-black leading-tight tracking-tight">{businessName}</h1>
    <p className="mt-3 text-lg text-muted-foreground">Elegí qué carta querés ver.</p>
    <ul className="mt-8 space-y-3.5">{menus.map((menu, index) => {
      const Icon = isTakeawayMenu(menu) ? ShoppingBag : Utensils;
      return <li key={menu.id}>
        <Link href={publicMenuPath(menu.establishmentId, menu.id)} style={{ backgroundColor: menuColor(index) }}
          className="flex min-h-32 items-center gap-5 rounded-3xl p-6 text-white focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-primary">
          <Icon aria-hidden="true" className="size-9 shrink-0" strokeWidth={1.75} />
          <span className="min-w-0">
            <span className="block break-words text-2xl font-black leading-tight">{menu.buttonLabel}</span>
            <span className="mt-1 block break-words text-base">Carta: {menu.name}</span>
            {promotionCounts[index] > 0 && <span className="mt-2.5 inline-block rounded-full px-3 py-1 text-sm font-bold"
              style={{ backgroundColor: "#F2C14E", color: "#0D2B45" }}>
              {promotionCounts[index] === 1 ? "1 promo" : `${promotionCounts[index]} promos`}
            </span>}
          </span>
        </Link>
      </li>;
    })}</ul>
  </section>;
}

/** Barra fija: siempre se ve en qué carta está el cliente. */
export function MenuSwitcher({ menus, selectedId }: { menus: BusinessMenu[]; selectedId: string }) {
  const color = menuColor(Math.max(0, menus.findIndex(({ id }) => id === selectedId)));
  return <nav aria-label="Elegir carta" className="sticky top-0 z-30 flex h-[var(--menu-bar-height)] items-center px-3" style={{ backgroundColor: color }}>
    <ul className="mx-auto flex w-full max-w-5xl gap-1 overflow-x-auto">{menus.map((menu) => {
      const selected = menu.id === selectedId;
      return <li key={menu.id} className="min-w-fit flex-1">
        <Link href={publicMenuPath(menu.establishmentId, menu.id)} aria-current={selected ? "page" : undefined}
          style={selected ? { color, backgroundColor: "#fff" } : undefined}
          className={`flex h-11 items-center justify-center whitespace-nowrap rounded-xl px-4 font-bold ${selected ? "" : "text-white"}`}>
          {menu.name}
        </Link>
      </li>;
    })}</ul>
  </nav>;
}
