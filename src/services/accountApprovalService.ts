import {
  findAccountApprovalRequests,
  updateAccountApprovalStatus,
  updateAccountPlanSelection,
} from "@/repositories/accountApprovalRepository";
import type { AccountApprovalRequest } from "@/types/accountApproval";
import { getCategoryPermissionsForUsers } from "@/services/categoryPermissionService";

export async function getAccountApprovalRequests(): Promise<AccountApprovalRequest[]> {
  const accounts = await findAccountApprovalRequests();
  const permissions = await getCategoryPermissionsForUsers(accounts.map((account) => account.userId));

  return accounts.map((account) => ({
    ...account,
    additionalCategories: (permissions.get(account.userId) ?? []).map((permission) => permission.category),
  }));
}

export async function reviewAccountApproval(input: {
  userId: string;
  status: "active" | "suspended";
  notes: string | null;
}): Promise<void> {
  await updateAccountApprovalStatus(input);
}


export async function updateAccountPlan(input: {
  userId: string;
  planId: string;
  billingPeriod: "monthly" | "annual";
}): Promise<void> {
  await updateAccountPlanSelection(input);
}
