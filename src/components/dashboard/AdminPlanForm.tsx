"use client";

import { Save } from "lucide-react";

import { updateAdminAccountPlanAction } from "@/actions/accountApprovalActions";
import { pricingPlans } from "@/lib/pricing";
import type { BillingPeriod, PricingPlanId } from "@/lib/pricing";

export function AdminPlanForm({
  userId,
  currentPlanId,
  currentBillingPeriod,
}: {
  userId: string;
  currentPlanId: PricingPlanId | null;
  currentBillingPeriod: BillingPeriod | null;
}) {
  return (
    <form action={updateAdminAccountPlanAction} className="rounded-2xl border border-slate-200 bg-white p-4">
      <input type="hidden" name="userId" value={userId} />
      <p className="text-sm font-semibold text-[#0D2B45]">Plan comercial</p>
      <p className="mt-1 text-xs leading-5 text-slate-500">
        Usalo después de coordinar el alta o el cambio de plan por WhatsApp.
      </p>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="text-xs font-medium text-slate-600">
          Plan
          <select
            name="planId"
            defaultValue={currentPlanId ?? "business"}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0D2B45] outline-none focus:border-[#127D8B] focus:ring-2 focus:ring-[#127D8B]/20"
          >
            {pricingPlans.map((plan) => (
              <option key={plan.id} value={plan.id}>{plan.title}</option>
            ))}
          </select>
        </label>

        <label className="text-xs font-medium text-slate-600">
          Facturación
          <select
            name="billingPeriod"
            defaultValue={currentBillingPeriod ?? "monthly"}
            className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0D2B45] outline-none focus:border-[#127D8B] focus:ring-2 focus:ring-[#127D8B]/20"
          >
            <option value="monthly">Mensual</option>
            <option value="annual">Anual</option>
          </select>
        </label>
      </div>

      <button
        type="submit"
        className="mt-3 inline-flex items-center gap-2 rounded-xl border border-[#127D8B]/20 bg-[#EAF7F7] px-3.5 py-2 text-sm font-semibold text-[#0F6975] transition hover:bg-[#DDF2F1]"
      >
        <Save className="h-4 w-4" />
        Guardar plan
      </button>
    </form>
  );
}
