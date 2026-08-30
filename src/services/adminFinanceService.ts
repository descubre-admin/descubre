import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getAccountApprovalRequests } from "@/services/accountApprovalService";
import type { SubscriptionStatus } from "@/types/subscription";

export type AdminTransferRow = {
  id: string;
  userId: string;
  email: string;
  userName: string;
  amountArs: number;
  status: "pending_review" | "approved" | "rejected" | "canceled";
  reportedAt: string;
  reviewedAt: string | null;
  reviewNotes: string | null;
};

export type AdminSubscriptionRow = {
  id: string;
  userId: string;
  email: string;
  userName: string;
  status: SubscriptionStatus;
  provider: "manual" | "mercado_pago" | "bank_transfer";
  amountArs: number;
  billingPeriod: "monthly" | "annual";
  startedAt: string | null;
  currentPeriodEnd: string | null;
  lastPaymentAt: string | null;
  nextAmountArs: number | null;
  changeEffectiveAt: string | null;
  createdAt: string;
};

export type AdminFinanceOverview = {
  totalAccounts: number;
  pendingVerification: number;
  waitingPayment: number;
  activeAccounts: number;
  suspendedAccounts: number;
  transferPending: number;
  pastDueSubscriptions: number;
  renewalsNext30Days: number;
  estimatedMonthlyRevenueArs: number;
  transfers: AdminTransferRow[];
  subscriptions: AdminSubscriptionRow[];
};

async function requireActiveAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("AUTH_REQUIRED");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, account_status")
    .eq("id", user.id)
    .maybeSingle<{ role: "owner" | "admin"; account_status: string }>();

  if (profile?.role !== "admin" || profile.account_status !== "active") {
    throw new Error("ADMIN_REQUIRED");
  }

  return user.id;
}

export async function getAdminFinanceOverview(): Promise<AdminFinanceOverview> {
  await requireActiveAdmin();

  const accounts = await getAccountApprovalRequests();
  const accountMap = new Map(
    accounts.map((account) => [
      account.userId,
      {
        email: account.email,
        userName:
          [account.firstName, account.lastName].filter(Boolean).join(" ").trim() ||
          account.email,
      },
    ]),
  );

  const admin = createAdminClient();
  const [{ data: subscriptionData, error: subscriptionError }, { data: transferData, error: transferError }] =
    await Promise.all([
      admin
        .from("subscriptions")
        .select(
          "id, user_id, status, provider, amount_ars, billing_period, started_at, current_period_end, last_payment_at, next_amount_ars, change_effective_at, created_at",
        )
        .order("created_at", { ascending: false }),
      admin
        .from("bank_transfer_payment_requests")
        .select("id, user_id, amount_ars, status, reported_at, reviewed_at, review_notes")
        .order("reported_at", { ascending: false }),
    ]);

  if (subscriptionError) {
    throw new Error(`Could not load subscriptions: ${subscriptionError.message}`);
  }
  if (transferError) {
    throw new Error(`Could not load bank transfers: ${transferError.message}`);
  }

  const latestByUser = new Map<string, AdminSubscriptionRow>();
  for (const row of subscriptionData ?? []) {
    if (latestByUser.has(row.user_id)) continue;
    const account = accountMap.get(row.user_id);
    latestByUser.set(row.user_id, {
      id: row.id,
      userId: row.user_id,
      email: account?.email ?? "—",
      userName: account?.userName ?? "Cuenta",
      status: row.status as SubscriptionStatus,
      provider: row.provider as AdminSubscriptionRow["provider"],
      amountArs: row.amount_ars,
      billingPeriod: row.billing_period as "monthly" | "annual",
      startedAt: row.started_at,
      currentPeriodEnd: row.current_period_end,
      lastPaymentAt: row.last_payment_at,
      nextAmountArs: row.next_amount_ars,
      changeEffectiveAt: row.change_effective_at,
      createdAt: row.created_at,
    });
  }

  const subscriptions = Array.from(latestByUser.values());
  const transfers: AdminTransferRow[] = (transferData ?? []).map((row) => {
    const account = accountMap.get(row.user_id);
    return {
      id: row.id,
      userId: row.user_id,
      email: account?.email ?? "—",
      userName: account?.userName ?? "Cuenta",
      amountArs: row.amount_ars,
      status: row.status as AdminTransferRow["status"],
      reportedAt: row.reported_at,
      reviewedAt: row.reviewed_at,
      reviewNotes: row.review_notes,
    };
  });

  const now = Date.now();
  const in30Days = now + 30 * 24 * 60 * 60 * 1000;
  const activeSubscriptions = subscriptions.filter((item) => item.status === "active");

  return {
    totalAccounts: accounts.length,
    pendingVerification: accounts.filter((item) => item.status === "pending").length,
    waitingPayment: accounts.filter((item) => item.status === "payment_pending").length,
    activeAccounts: accounts.filter((item) => item.status === "active").length,
    suspendedAccounts: accounts.filter((item) => item.status === "suspended").length,
    transferPending: transfers.filter((item) => item.status === "pending_review").length,
    pastDueSubscriptions: subscriptions.filter((item) => item.status === "past_due").length,
    renewalsNext30Days: activeSubscriptions.filter((item) => {
      if (!item.currentPeriodEnd) return false;
      const time = new Date(item.currentPeriodEnd).getTime();
      return time >= now && time <= in30Days;
    }).length,
    estimatedMonthlyRevenueArs: activeSubscriptions.reduce(
      (total, item) =>
        total + (item.billingPeriod === "annual" ? Math.round(item.amountArs / 12) : item.amountArs),
      0,
    ),
    transfers,
    subscriptions,
  };
}
