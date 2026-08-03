"use client";

import { useState, useTransition } from "react";
import {
  AlertTriangle,
  Trash2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { deleteEstablishmentAction } from "@/actions/deleteEstablishmentAction";

type DeleteEstablishmentDialogProps = {
  establishmentId: string;
  establishmentName: string;
};

export function DeleteEstablishmentDialog({
  establishmentId,
  establishmentName,
}: DeleteEstablishmentDialogProps) {
  const [
    confirmationName,
    setConfirmationName,
  ] = useState("");

  const [
    isPending,
    startTransition,
  ] = useTransition();

  const [
    isOpen,
    setIsOpen,
  ] = useState(false);

  const canDelete =
    confirmationName.trim() ===
    establishmentName;

  async function handleDelete() {
    startTransition(async () => {
      const result =
        await deleteEstablishmentAction(
          establishmentId,
          confirmationName,
        );

      if (!result.success) {
        alert(result.message);
        return;
      }

      window.location.href =
        "/dashboard";
    });
  }

  if (!isOpen) {
    return (
      <Button
        variant="destructive"
        onClick={() => setIsOpen(true)}
      >
        <Trash2 />
        Eliminar comercio
      </Button>
    );
  }

  return (
    <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 size-6 text-red-600" />

        <div>
          <h3 className="text-lg font-bold text-red-700">
            Eliminar comercio
          </h3>

          <p className="mt-2 text-sm text-red-700">
            Esta acción es irreversible.
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-xl bg-white p-4 text-sm">
        <p className="font-semibold">
          Se eliminarán:
        </p>

        <ul className="mt-3 space-y-1 text-muted-foreground">
          <li>✓ Comercio</li>
          <li>✓ Promociones</li>
          <li>✓ Imágenes</li>
          <li>✓ Alojamiento</li>
          <li>✓ Disponibilidad</li>
          <li>✓ Amenidades</li>
          <li>
            ✓ Toda la información
            relacionada
          </li>
        </ul>
      </div>

      <p className="mt-6 text-sm font-semibold">
        Escribí el nombre del comercio
        para confirmar:
      </p>

      <p className="mt-2 rounded-lg bg-white px-3 py-2 font-bold">
        {establishmentName}
      </p>

      <input
        value={confirmationName}
        onChange={(event) =>
          setConfirmationName(
            event.target.value,
          )
        }
        className="mt-4 w-full rounded-xl border px-4 py-3"
        placeholder="Nombre del comercio"
      />

      <div className="mt-6 flex justify-end gap-3">
        <Button
          variant="outline"
          onClick={() =>
            setIsOpen(false)
          }
        >
          Cancelar
        </Button>

        <Button
          variant="destructive"
          disabled={
            !canDelete || isPending
          }
          onClick={handleDelete}
        >
          Eliminar definitivamente
        </Button>
      </div>
    </div>
  );
}