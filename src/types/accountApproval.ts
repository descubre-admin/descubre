import type { AccountStatus } from "@/lib/accountApproval";
import type { BillingPeriod, EstablishmentCategory, PricingPlanId } from "@/lib/pricing";

export type AccountApprovalRequest = {
  userId: string;
  email: string;
  firstName: string;
  lastName: string;
  status: AccountStatus;
  planId: PricingPlanId | null;
  billingPeriod: BillingPeriod | null;
  verificationNotes: string | null;
  verifiedAt: string | null;
  createdAt: string;
  additionalCategories: EstablishmentCategory[];
};
