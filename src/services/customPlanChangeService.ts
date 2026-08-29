import { createClient } from "@/lib/supabase/server";

export type CustomPlanChangeQuote = {
  changeKind: "same" | "upgrade" | "downgrade" | "mixed";
  amountDueNowArs: number;
  nextAmountArs: number;
  currentPeriodEnd: string;
  remainingRatio: number;
  billingPeriodChanges: boolean;
};

type QuoteRow = {
  change_kind: CustomPlanChangeQuote["changeKind"];
  amount_due_now_ars: number | string;
  next_amount_ars: number | string;
  current_period_end: string;
  remaining_ratio: number | string;
  billing_period_changes: boolean;
};

export async function getCustomPlanChangeQuote(config: string, billingPeriod: "monthly" | "annual"): Promise<CustomPlanChangeQuote> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("quote_custom_plan_change", {
    target_plan_config: config,
    target_billing_period: billingPeriod,
  });
  if (error) throw new Error(`Could not quote custom plan change: ${error.message}`);
  const row = (Array.isArray(data) ? data[0] : data) as QuoteRow | null;
  if (!row) throw new Error("Could not quote custom plan change.");
  return {
    changeKind: row.change_kind,
    amountDueNowArs: Number(row.amount_due_now_ars) || 0,
    nextAmountArs: Number(row.next_amount_ars) || 0,
    currentPeriodEnd: row.current_period_end,
    remainingRatio: Number(row.remaining_ratio) || 0,
    billingPeriodChanges: Boolean(row.billing_period_changes),
  };
}
