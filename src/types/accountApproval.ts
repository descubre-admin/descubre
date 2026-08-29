import type { AccountStatus } from "@/lib/accountApproval";
import type { BillingPeriod, PricingPlanId } from "@/lib/pricing";
import type { AccountCategoryPermission } from "@/types/categoryPermission";

export type AccountApprovalRequest = {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  status: AccountStatus;
  planId: PricingPlanId | null;
  billingPeriod: BillingPeriod | null;
  customPlanConfig: string | null;
  customPlanMonthlyPriceArs: number | null;
  customPlanAnnualPriceArs: number | null;
  verificationNotes: string | null;
  verifiedAt: string | null;
  createdAt: string;
  categoryPermissions: AccountCategoryPermission[];
};
