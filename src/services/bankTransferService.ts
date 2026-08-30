import { createClient } from "@/lib/supabase/server";

export type PendingBankTransfer = {
  id: string;
  amountArs: number;
  reportedAt: string;
};

type PendingBankTransferRow = {
  id: string;
  amount_ars: number;
  reported_at: string;
};

export async function getPendingBankTransfer(
  userId: string,
): Promise<PendingBankTransfer | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("bank_transfer_payment_requests")
    .select("id, amount_ars, reported_at")
    .eq("user_id", userId)
    .eq("status", "pending_review")
    .order("reported_at", { ascending: false })
    .limit(1)
    .maybeSingle<PendingBankTransferRow>();

  if (error) {
    console.error("Could not load pending bank transfer:", error);
    return null;
  }

  return data
    ? { id: data.id, amountArs: data.amount_ars, reportedAt: data.reported_at }
    : null;
}
