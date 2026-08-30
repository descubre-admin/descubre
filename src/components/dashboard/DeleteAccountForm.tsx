"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";

import { deleteAccountPermanentlyAction } from "@/actions/adminAccountDeletionActions";

export function DeleteAccountForm({
  userId,
  userName,
}: {
  userId: string;
  userName: string;
}) {
  const [open, setOpen] = useState(false);
  const [confirmation, setConfirmation] = useState("");

  if (!open) {
    return (
      <div className="rounded-2xl border border-destructive/25 bg-destructive/5 p-4">
        <p className="text-sm font-bold text-foreground">Eliminar cuenta</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          Borra definitivamente la cuenta y sus datos relacionados. Si tiene Mercado Pago, primero cancela la suscripción.
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-3 inline-flex items-center gap-2 rounded-xl border border-destructive/30 px-3.5 py-2 text-sm font-semibold text-destructive transition hover:bg-destructive/10"
        >
          <Trash2 className="size-4" />
          Eliminar definitivamente
        </button>
      </div>
    );
  }

  return (
    <form action={deleteAccountPermanentlyAction} className="rounded-2xl border border-destructive/40 bg-destructive/5 p-4">
      <input type="hidden" name="userId" value={userId} />
      <p className="text-sm font-bold text-destructive">Eliminar definitivamente a {userName}</p>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">
        Se eliminarán publicaciones, imágenes, plan, permisos, suscripciones, transferencias y pagos relacionados. Esta acción no se puede deshacer.
      </p>
      <label className="mt-4 block text-xs font-semibold text-foreground">
        Escribí <strong>ELIMINAR</strong> para confirmar
      </label>
      <input
        name="confirmation"
        value={confirmation}
        onChange={(event) => setConfirmation(event.target.value)}
        autoComplete="off"
        className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-destructive"
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={confirmation !== "ELIMINAR"}
          className="inline-flex items-center gap-2 rounded-xl bg-destructive px-4 py-2.5 text-sm font-bold text-destructive-foreground disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 className="size-4" />
          Borrar cuenta y todos sus datos
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            setConfirmation("");
          }}
          className="rounded-xl border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-muted"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
