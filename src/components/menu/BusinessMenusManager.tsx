import Link from "next/link";

import {
  createBusinessMenuAction,
  deleteBusinessMenuAction,
  renameBusinessMenuAction,
  setBusinessMenuVisibilityAction,
} from "@/actions/businessMenusActions";
import { maxBusinessMenus, menuDashboardPath, publicMenuPath, publicMenus } from "@/lib/businessMenus";
import type { BusinessMenu } from "@/types/businessMenus";
import { CopyMenuLink } from "./CopyMenuLink";
import { MenuActionForm } from "./MenuActionForm";

const field = "mt-2 block w-full rounded-xl border border-border bg-background px-3.5 py-3 font-normal";
const button = "inline-flex min-h-11 items-center rounded-xl border border-border bg-background px-4 text-sm font-semibold disabled:opacity-50";
const primary = "inline-flex min-h-11 items-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground disabled:opacity-50";

export function BusinessMenusManager({ establishmentId, menus, selectedId, businessPublished }: {
  establishmentId: string;
  menus: BusinessMenu[];
  selectedId: string;
  businessPublished: boolean;
}) {
  const several = menus.length > 1;
  const visible = publicMenus(menus);
  const ids = (menuId: string) => <>
    <input type="hidden" name="establishmentId" value={establishmentId} />
    <input type="hidden" name="menuId" value={menuId} />
  </>;

  return <section aria-label="Tus cartas" className="mt-5 space-y-4">
    {several && <>
      <div>
        <h2 className="text-xl font-black">Tus cartas</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {visible.length > 1
            ? "Se abren con el mismo QR. El cliente elige cuál quiere ver."
            : "Cuando muestres más de una, el cliente va a poder elegir con el mismo QR."}
        </p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">{menus.map((menu) => {
        const selected = menu.id === selectedId;
        const shown = menu.isVisible && menu.content !== "empty";
        return <li key={menu.id} className={`rounded-2xl border bg-card p-4 sm:p-5 ${selected ? "border-primary ring-1 ring-primary" : "border-border"}`}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="min-w-0 break-words text-lg font-black">{menu.name}</h3>
            <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-bold ${shown ? "bg-emerald-50 text-emerald-800" : "bg-muted text-foreground"}`}>
              {shown ? "Visible" : menu.content === "empty" ? "Vacía" : "Oculta"}
            </span>
          </div>
          <p className="mt-1 break-words text-sm text-muted-foreground">El cliente ve: «{menu.buttonLabel}»</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {selected
              ? <span aria-current="true" className="inline-flex min-h-11 items-center rounded-xl bg-secondary px-4 text-sm font-bold text-secondary-foreground">La estás editando</span>
              : <Link className={primary} href={menuDashboardPath(establishmentId, menu.id)}>Editar esta carta</Link>}
            {menu.content !== "empty" && <MenuActionForm action={setBusinessMenuVisibilityAction} submitClassName={button} submitLabel={menu.isVisible ? "Ocultar" : "Mostrar a los clientes"}>
              {ids(menu.id)}
              <input type="hidden" name="visible" value={menu.isVisible ? "false" : "true"} />
            </MenuActionForm>}
            {shown && businessPublished && <CopyMenuLink className={button} path={publicMenuPath(establishmentId, menu.id)} />}
          </div>
          <details className="mt-3">
            <summary className="cursor-pointer py-2 text-sm font-semibold text-primary">Cambiar nombre{menu.isMain ? "" : " o borrar"}</summary>
            <MenuActionForm action={renameBusinessMenuAction} className="mt-2 space-y-3" submitClassName={primary} submitLabel="Guardar nombres">
              {ids(menu.id)}
              <label className="block text-sm font-semibold">Nombre de la carta
                <input name="name" required minLength={2} maxLength={40} defaultValue={menu.name} className={field} />
              </label>
              <label className="block text-sm font-semibold">Texto del botón para el cliente
                <input name="buttonLabel" required minLength={2} maxLength={40} defaultValue={menu.buttonLabel} className={field} />
              </label>
            </MenuActionForm>
            {!menu.isMain && <details className="mt-3">
              <summary className="cursor-pointer py-2 text-sm font-semibold text-red-700">Borrar esta carta</summary>
              <MenuActionForm action={deleteBusinessMenuAction} className="mt-1 space-y-3" submitClassName="inline-flex min-h-11 items-center rounded-xl bg-red-700 px-5 text-sm font-bold text-white disabled:opacity-50" submitLabel={`Sí, borrar ${menu.name}`}>
                {ids(menu.id)}
                <p className="text-sm">Se borran sus platos, fotos y archivos. No se puede deshacer. Las otras cartas no cambian.</p>
              </MenuActionForm>
            </details>}
          </details>
        </li>;
      })}</ul>
    </>}

    {menus.length < maxBusinessMenus && <details className="rounded-2xl border border-border bg-card">
      <summary className="cursor-pointer p-5 font-black">+ Agregar otra carta
        {!several && <span className="mt-1 block text-sm font-normal text-muted-foreground">Por ejemplo, una para rotisería con otros precios. Usa el mismo QR.</span>}
      </summary>
      <MenuActionForm action={createBusinessMenuAction} className="grid gap-4 border-t border-border p-5 sm:grid-cols-2" submitClassName={primary} submitLabel="Crear carta">
        {ids(selectedId)}
        <label className="text-sm font-semibold">Nombre de la carta
          <input name="name" required minLength={2} maxLength={40} placeholder="Rotisería" className={field} />
        </label>
        <label className="text-sm font-semibold">Texto del botón para el cliente
          <input name="buttonLabel" required minLength={2} maxLength={40} placeholder="Para llevar" className={field} />
        </label>
        <label className="text-sm font-semibold sm:col-span-2">Empezar con
          <select name="sourceId" defaultValue={selectedId} className={field}>
            {menus.map((menu) => <option key={menu.id} value={menu.id}>Una copia de {menu.name}</option>)}
            <option value="">Una carta vacía</option>
          </select>
        </label>
        <label className="text-sm font-semibold">Precios de la copia
          <select name="priceChange" defaultValue="same" className={field}>
            <option value="same">Dejar iguales</option>
            <option value="down">Bajar todos</option>
            <option value="up">Subir todos</option>
          </select>
        </label>
        <label className="text-sm font-semibold">Porcentaje, si los cambiás
          <input name="percent" type="number" inputMode="decimal" min={0} max={300} step="0.1" placeholder="10" className={field} />
        </label>
        <p className="text-sm text-muted-foreground sm:col-span-2">
          Los precios se redondean de a $10. El porcentaje no cambia los PDF ni las fotos de la carta. La carta original queda como está, y la nueva empieza oculta para que la revises.
        </p>
      </MenuActionForm>
    </details>}
  </section>;
}
