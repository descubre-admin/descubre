import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";

import { AccountReviewForm } from "@/components/dashboard/AccountReviewForm";
import { getPricingPlan } from "@/lib/pricing";
import { createClient } from "@/lib/supabase/server";
import { getAccountApprovalRequests } from "@/services/accountApprovalService";

type AdminAccountsPageProps = {
  searchParams: Promise<{ message?: string; error?: string }>;
};

export default async function AdminAccountsPage({ searchParams }: AdminAccountsPageProps) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle<{ role: "owner" | "admin" }>();

  if (profile?.role !== "admin") redirect("/dashboard");

  const [{ message, error }, accounts] = await Promise.all([
    searchParams,
    getAccountApprovalRequests(),
  ]);

  const pendingCount = accounts.filter((account) => account.status === "pending").length;

  return (
    <main className="min-h-screen bg-[#F6F8FA]">
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#127D8B]">
              Administración
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0D2B45] sm:text-4xl">
              Aprobación de cuentas
            </h1>
            <p className="mt-2 text-slate-600">
              Revisá el contacto realizado por WhatsApp y activá solamente las cuentas verificadas.
            </p>
          </div>
          <div className="rounded-2xl bg-white px-5 py-3 text-sm shadow-sm ring-1 ring-slate-200">
            <span className="font-bold text-[#0D2B45]">{pendingCount}</span> pendientes
          </div>
        </div>

        {message ? <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</div> : null}
        {error ? <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div> : null}

        <div className="mt-8 space-y-4">
          {accounts.length === 0 ? (
            <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <ShieldCheck className="mx-auto h-9 w-9 text-[#127D8B]" />
              <p className="mt-3 font-semibold text-[#0D2B45]">No hay cuentas para revisar.</p>
            </div>
          ) : accounts.map((account) => {
            const plan = account.planId ? getPricingPlan(account.planId) : null;
            return (
              <article key={account.userId} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-xl font-bold text-[#0D2B45]">
                        {account.firstName} {account.lastName}
                      </h2>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${account.status === "pending" ? "bg-amber-100 text-amber-800" : account.status === "active" ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"}`}>
                        {account.status === "pending" ? "Pendiente" : account.status === "active" ? "Activa" : "Suspendida"}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{account.email}</p>
                    <dl className="mt-5 grid gap-3 text-sm">
                      <div><dt className="text-slate-500">Plan</dt><dd className="font-semibold text-[#0D2B45]">{plan?.title ?? "Sin plan"}</dd></div>
                      <div><dt className="text-slate-500">Facturación</dt><dd className="font-semibold text-[#0D2B45]">{account.billingPeriod === "annual" ? "Anual" : account.billingPeriod === "monthly" ? "Mensual" : "—"}</dd></div>
                      <div><dt className="text-slate-500">Registro</dt><dd className="font-semibold text-[#0D2B45]">{new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" }).format(new Date(account.createdAt))}</dd></div>
                      {account.verifiedAt ? (
                        <div><dt className="text-slate-500">Verificada</dt><dd className="font-semibold text-[#0D2B45]">{new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" }).format(new Date(account.verifiedAt))}</dd></div>
                      ) : null}
                    </dl>
                  </div>

                  <AccountReviewForm
                    userId={account.userId}
                    userName={`${account.firstName} ${account.lastName}`.trim() || account.email}
                    verificationNotes={account.verificationNotes}
                  />
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
