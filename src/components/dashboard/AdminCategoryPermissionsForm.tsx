"use client";

import { KeyRound, Save } from "lucide-react";

import { updateAdminCategoryPermissionsAction } from "@/actions/accountApprovalActions";
import type { EstablishmentCategory } from "@/lib/pricing";

const options: { value: EstablishmentCategory; label: string; helper: string }[] = [
  { value: "accommodations", label: "Alojamiento", helper: "Permite crear 1 alojamiento adicional al plan principal." },
  { value: "businesses", label: "Comercio", helper: "Permite crear 1 comercio aunque el plan principal sea otro." },
  { value: "services", label: "Servicio", helper: "Permite crear 1 servicio aunque el plan principal sea otro." },
];

export function AdminCategoryPermissionsForm({
  userId,
  currentCategories,
  primaryCategory,
}: {
  userId: string;
  currentCategories: EstablishmentCategory[];
  primaryCategory: EstablishmentCategory | null;
}) {
  return (
    <form action={updateAdminCategoryPermissionsAction} className="rounded-2xl border border-slate-200 bg-white p-4">
      <input type="hidden" name="userId" value={userId} />
      <div className="flex items-center gap-2">
        <KeyRound className="h-4 w-4 text-[#127D8B]" />
        <p className="text-sm font-semibold text-[#0D2B45]">Permisos adicionales</p>
      </div>
      <p className="mt-1 text-xs leading-5 text-slate-500">
        Habilitá otra categoría sin cambiar el plan principal de la cuenta.
      </p>

      <div className="mt-3 space-y-2">
        {options.map((option) => {
          const isPrimary = primaryCategory === option.value;
          return (
            <label key={option.value} className={`flex gap-3 rounded-xl border p-3 ${isPrimary ? "border-slate-200 bg-slate-50 opacity-60" : "border-slate-200 bg-white"}`}>
              <input
                type="checkbox"
                name="additionalCategories"
                value={option.value}
                defaultChecked={currentCategories.includes(option.value)}
                disabled={isPrimary}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#127D8B] focus:ring-[#127D8B]"
              />
              <span>
                <span className="block text-sm font-semibold text-[#0D2B45]">
                  {option.label}{isPrimary ? " · incluido en el plan" : ""}
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-slate-500">{option.helper}</span>
              </span>
            </label>
          );
        })}
      </div>

      <button
        type="submit"
        className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[#127D8B]/20 bg-[#EAF7F7] px-3.5 py-2 text-sm font-semibold text-[#0F6975] transition hover:bg-[#DDF2F1]"
      >
        <Save className="h-4 w-4" />
        Guardar permisos
      </button>
    </form>
  );
}
