import {
  findAccountApprovalRequests,
  updateAccountApprovalStatus,
} from "@/repositories/accountApprovalRepository";
import type { AccountApprovalRequest } from "@/types/accountApproval";

export async function getAccountApprovalRequests(): Promise<AccountApprovalRequest[]> {
  return findAccountApprovalRequests();
}

export async function reviewAccountApproval(input: {
  userId: string;
  status: "active" | "suspended";
  notes: string | null;
}): Promise<void> {
  await updateAccountApprovalStatus(input);
}
