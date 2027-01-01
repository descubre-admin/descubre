"use client";

import { useState } from "react";

import { deleteBusinessMenuItemAction } from "@/actions/businessMenuActions";

export function DeleteMenuItemButton({
  establishmentId,
  menuId,
  itemId,
  itemName,
}: {
  establishmentId: string;
  menuId: string;
  itemId: string;
  itemName: string;
}) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="text-xs font-bold text-red-600 hover:text-red-700"
      >
        Eliminar
      </button>
    );
  }

  return (
    <form
      action={deleteBusinessMenuItemAction}
      className="flex flex-wrap items-center gap-2"
    >
      <input
        type="hidden"
        name="establishmentId"
        value={establishmentId}
      />
      <input type="hidden" name="menuId" value={menuId} />
      <input type="hidden" name="itemId" value={itemId} />
      <span className="text-xs text-muted-foreground">
        ¿Eliminar {itemName}?
      </span>
      <button
        type="submit"
        className="rounded-lg bg-red-600 px-2.5 py-1.5 text-xs font-bold text-white"
      >
        Sí, eliminar
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="rounded-lg border border-border px-2.5 py-1.5 text-xs font-bold"
      >
        Cancelar
      </button>
    </form>
  );
}
