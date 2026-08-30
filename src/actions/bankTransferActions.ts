"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export async function reportBankTransferPayment(): Promise<never> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.rpc("report_bank_transfer_payment");
  if (error) {
    console.error("Could not report bank transfer payment:", error);
    redirect("/dashboard?error=No pudimos registrar el aviso de transferencia.");
  }

  revalidatePath("/dashboard");
  revalidatePath("/payment/transfer/status");
  redirect("/payment/transfer/status");
}
