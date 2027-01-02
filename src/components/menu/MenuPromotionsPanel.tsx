import Link from "next/link";

import { maxPromotionsPerMenu, promotionEndLabel, promotionsForMenu } from "@/lib/menuPromotions";
import { isWithinSchedule, withSchedule } from "@/lib/promotionSchedule";
import type { PublicPromotionListing } from "@/types/promotion";
import { formatCurrency } from "@/utils/formatCurrency";

/** Las promos vigentes de una carta y si el cliente las está viendo ahora. */
export function MenuPromotionsPanel({ establishmentId, menuId, promotions }: {
  establishmentId: string;
  menuId: string;
  promotions: PublicPromotionListing[];
}) {
  const shown = new Set(promotionsForMenu(promotions, menuId).map(({ id }) => id));
  const all = promotions.filter((promotion) => promotion.menuIds.includes(menuId));
  return <section className="mt-5 rounded-2xl border border-border bg-card p-5">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 className="text-lg font-black">Promos en esta carta</h2>
        <p className="mt-1 text-sm text-muted-foreground">Aparecen arriba de los platos, hasta {maxPromotionsPerMenu} a la vez. Cuando terminan, se sacan solas.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Link className="inline-flex min-h-11 items-center rounded-xl border border-border px-4 text-sm font-semibold" href={`/dashboard/establishments/${establishmentId}`}>Ver todas mis promos</Link>
        <Link className="inline-flex min-h-11 items-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground" href={`/dashboard/menu/${establishmentId}/promo?carta=${menuId}`}>Crear promo</Link>
      </div>
    </div>
    {all.length > 0 && <ul className="mt-4 divide-y divide-border border-t border-border">{all.map((promotion) => {
      const when = withSchedule(promotion, promotionEndLabel(promotion.endsAt));
      return <li key={promotion.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
        <div className="min-w-0">
          <p className="break-words font-bold">{promotion.title} · {formatCurrency(promotion.promotionalPrice ?? 0, promotion.currencyCode)}</p>
          <p className="text-sm text-muted-foreground">{when ?? "Sin fecha de fin"}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${shown.has(promotion.id) ? "bg-emerald-50 text-emerald-800" : "bg-muted text-foreground"}`}>
            {shown.has(promotion.id) ? "Se ve ahora" : isWithinSchedule(promotion) ? `En espera: ya hay ${maxPromotionsPerMenu}` : "Fuera de horario"}
          </span>
          <Link className="inline-flex min-h-11 items-center text-sm font-semibold text-primary" aria-label={`Editar ${promotion.title}`}
            href={`/dashboard/establishments/${establishmentId}/promotions/${promotion.id}/edit`}>Editar</Link>
        </div>
      </li>;
    })}</ul>}
  </section>;
}
