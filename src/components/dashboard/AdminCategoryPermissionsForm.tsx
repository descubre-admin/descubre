"use client";

import { KeyRound, Save } from "lucide-react";

import { updateAdminCategoryPermissionsAction } from "@/actions/accountApprovalActions";
import type { EstablishmentCategory } from "@/lib/pricing";
import type { AccountCategoryPermission } from "@/types/categoryPermission";

const options: { value: EstablishmentCategory; label: string; helper: string }[] = [
  { value: "accommodations", label: "Alojamientos", helper: "Cantidad máxima de alojamientos que puede administrar esta cuenta." },
  { value: "businesses", label: "Comercios", helper: "Cantidad máxima de comercios que puede administrar esta cuenta." },
  { value: "services", label: "Servicios", helper: "Cantidad máxima de servicios que puede administrar esta cuenta." },
];

export function AdminCategoryPermissionsForm({
  userId,
  currentPermissions,
  primaryCategory,
  primaryPlanLimit,
}: {
  userId: string;
  currentPermissions: AccountCategoryPermission[];
  primaryCategory: EstablishmentCategory | null;
  primaryPlanLimit: number;
}) {
  const permissionByCategory = new Map(
    currentPermissions.map((permission) => [permission.category, permission.maxEstablishments]),
  );

  return (
    <form action={updateAdminCategoryPermissionsAction} className="rounded-2xl border border-slate-200 bg-white p-4">
      <input type="hidden" name="userId" value={userId} />
      <div className="flex items-center gap-2">
        <KeyRound className="h-4 w-4 text-[#127D8B]" />
        <p className="text-sm font-semibold text-[#0D2B45]">Límites de publicaciones</p>
      </div>
      <p className="mt-1 text-xs leading-5 text-slate-500">
        Definí cuántos alojamientos, comercios o servicios puede administrar esta cuenta. Dejá vacío para no habilitar una categoría adicional.
      </p>

      <div className="mt-3 space-y-2">
        {options.map((option) => {
          const isPrimary = primaryCategory === option.value;
          const savedLimit = permissionByCategory.get(option.value);
          const defaultValue = isPrimary
            ? Math.max(primaryPlanLimit, savedLimit ?? 0)
            : savedLimit ?? "";

          return (
            <label key={option.value} className="grid grid-cols-[1fr_88px] items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
              <span>
                <span className="block text-sm font-semibold text-[#0D2B45]">
                  {option.label}{isPrimary ? " · incluido en el plan" : ""}
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-slate-500">{option.helper}</span>
              </span>
              <input
                type="number"
                name={`limit_${option.value}`}
                min={isPrimary ? primaryPlanLimit : 1}
                max={100}
                step={1}
                defaultValue={defaultValue}
                placeholder={isPrimary ? String(primaryPlanLimit) : "—"}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-center text-sm font-semibold text-[#0D2B45] outline-none focus:border-[#127D8B] focus:ring-2 focus:ring-[#127D8B]/20"
              />
            </label>
          );
        })}
      </div>

      <button
        type="submit"
        className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[#127D8B]/20 bg-[#EAF7F7] px-3.5 py-2 text-sm font-semibold text-[#0F6975] transition hover:bg-[#DDF2F1]"
      >
        <Save className="h-4 w-4" />
        Guardar límites
      </button>
    </form>
  );
}
