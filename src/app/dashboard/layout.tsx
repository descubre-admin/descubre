import type { ReactNode } from "react";

import { redirect } from "next/navigation";

import { AccountApprovalGate } from "@/components/dashboard/AccountApprovalGate";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardMobileMenu } from "@/components/dashboard/DashboardMobileMenu";
import { createClient } from "@/lib/supabase/server";
import type { AccountStatus } from "@/lib/accountApproval";
import type { BillingPeriod, PricingPlanId } from "@/lib/pricing";
import { getAllowedCategory } from "@/lib/planPermissions";
import { getLatestSubscription } from "@/services/subscriptionService";
import { resolvePlanEntitlement } from "@/services/planEntitlementService";
import { getUserCategoryPermissions } from "@/services/categoryPermissionService";
import { getPendingBankTransfer } from "@/services/bankTransferService";

type DashboardLayoutProps = {
  children: ReactNode;
};

type DashboardProfile = {
  first_name: string;
  last_name: string;
  role: "owner" | "admin";
  account_status: AccountStatus;
  selected_plan_id: PricingPlanId | null;
  billing_period: BillingPeriod | null;
};

export default async function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name, last_name, role, account_status, selected_plan_id, billing_period")
    .eq("id", user.id)
    .maybeSingle<DashboardProfile>();

  const firstName =
    profile?.first_name?.trim() ||
    String(user.user_metadata?.first_name ?? "").trim() ||
    "Usuario";

  const subscription = await getLatestSubscription(user.id);

  if (profile?.account_status !== "active") {
    if (profile?.account_status === "payment_pending") {
      const pendingTransfer = await getPendingBankTransfer(user.id);
      if (pendingTransfer) {
        redirect("/payment/transfer/status");
      }
    }

    const gateStatus = profile?.account_status === "suspended"
      ? "suspended"
      : profile?.account_status === "payment_pending"
        ? "payment_pending"
        : "pending";

    return (
      <AccountApprovalGate
        status={gateStatus}
        firstName={firstName}
        email={user.email ?? null}
        amountArs={subscription?.amountArs ?? null}
        billingPeriod={subscription?.billingPeriod ?? null}
      />
    );
  }

  const userName = [profile?.first_name, profile?.last_name]
    .filter(Boolean)
    .join(" ")
    .trim() || null;
  const isAdmin = profile?.role === "admin";
  const entitlement = resolvePlanEntitlement({
    subscription,
    legacyPlanId: profile?.selected_plan_id ?? null,
    legacyBillingPeriod: profile?.billing_period ?? null,
  });
  const allowedCategory = getAllowedCategory(entitlement.planId);
  const additionalPermissions = isAdmin ? [] : await getUserCategoryPermissions(user.id);
  const allowedCategories = Array.from(new Set([
    ...(allowedCategory ? [allowedCategory] : []),
    ...additionalPermissions.map((permission) => permission.category),
  ]));

  return (
    <div className="min-h-screen bg-slate-50">
      <DashboardMobileMenu
        userName={userName}
        isAdmin={isAdmin}
        allowedCategories={allowedCategories}
      />

      <div className="flex min-h-screen">
        <div className="hidden shrink-0 lg:block">
          <DashboardSidebar
            userName={userName}
            isAdmin={isAdmin}
            allowedCategories={allowedCategories}
          />
        </div>

        <main className="min-w-0 flex-1 pb-[92px] lg:pb-0">
          <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
