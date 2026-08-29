import { createClient } from "@/lib/supabase/server";
import {
  isCustomBillingPeriod,
  parseCustomPlan,
  type CustomBillingPeriod,
  type CustomPlanModule,
} from "@/lib/customPlan";

type CurrentCustomPlanRow = {
  config: string;
  billing_period: string;
  monthly_price_ars: number;
  annual_price_ars: number;
  created_at: string;
  updated_at: string;
};

export type CurrentCustomPlan = {
  config: string;
  modules: CustomPlanModule[];
  billingPeriod: CustomBillingPeriod;
  monthlyPriceArs: number;
  annualPriceArs: number;
  createdAt: string;
  updatedAt: string;
};

export async function getCurrentCustomPlan(
  userId: string,
): Promise<CurrentCustomPlan | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("account_custom_plans")
    .select(
      "config, billing_period, monthly_price_ars, annual_price_ars, created_at, updated_at",
    )
    .eq("user_id", userId)
    .maybeSingle<CurrentCustomPlanRow>();

  if (error) {
    console.error("Could not load protected custom plan:", error);
    return null;
  }

  if (!data) return null;

  const modules = parseCustomPlan(data.config);
  const billingPeriod = isCustomBillingPeriod(data.billing_period)
    ? data.billing_period
    : undefined;

  if (!modules || !billingPeriod) {
    console.error("Stored custom plan is invalid.");
    return null;
  }

  return {
    config: data.config,
    modules,
    billingPeriod,
    monthlyPriceArs: data.monthly_price_ars,
    annualPriceArs: data.annual_price_ars,
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}
