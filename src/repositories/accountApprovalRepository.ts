import { createClient } from "@/lib/supabase/server";
import type { AccountStatus } from "@/lib/accountApproval";
import type { AccountApprovalRequest } from "@/types/accountApproval";

type AccountApprovalRow = {
  user_id: string;
  email: string;
  first_name: string;
  last_name: string;
  account_status: AccountStatus;
  selected_plan_id: AccountApprovalRequest["planId"];
  billing_period: AccountApprovalRequest["billingPeriod"];
  custom_plan_config: string | null;
  custom_plan_monthly_price_ars: number | null;
  custom_plan_annual_price_ars: number | null;
  verification_notes: string | null;
  verified_at: string | null;
  created_at: string;
};

export async function findAccountApprovalRequests(): Promise<AccountApprovalRequest[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("list_account_approval_requests");

  if (error) {
    throw new Error(`Could not load account approval requests: ${error.message}`);
  }

  return ((data ?? []) as AccountApprovalRow[]).map((row) => ({
    userId: row.user_id,
    email: row.email,
    firstName: row.first_name,
    lastName: row.last_name,
    status: row.account_status,
    planId: row.selected_plan_id,
    billingPeriod: row.billing_period,
    customPlanConfig: row.custom_plan_config,
    customPlanMonthlyPriceArs: row.custom_plan_monthly_price_ars,
    customPlanAnnualPriceArs: row.custom_plan_annual_price_ars,
    verificationNotes: row.verification_notes,
    verifiedAt: row.verified_at,
    createdAt: row.created_at,
    categoryPermissions: [],
  }));
}

export async function updateAccountApprovalStatus({
  userId,
  status,
  notes,
}: {
  userId: string;
  status: "active" | "suspended";
  notes: string | null;
}): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("review_account_approval", {
    target_user_id: userId,
    target_status: status,
    review_notes: notes,
  });

  if (error) {
    throw new Error(`Could not review account approval: ${error.message}`);
  }
}


export async function updateAccountPlanSelection({
  userId,
  planId,
  billingPeriod,
}: {
  userId: string;
  planId: string;
  billingPeriod: "monthly" | "annual";
}): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_update_account_plan", {
    target_user_id: userId,
    target_plan_id: planId,
    target_billing_period: billingPeriod,
  });

  if (error) {
    throw new Error(`Could not update account plan: ${error.message}`);
  }
}
