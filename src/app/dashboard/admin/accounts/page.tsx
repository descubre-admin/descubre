import { redirect } from "next/navigation";
import { CheckCircle2, ShieldCheck, UserX } from "lucide-react";

import { reviewAccountApprovalAction } from "@/actions/accountApprovalActions";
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
                    </dl>
                  </div>

                  <form action={reviewAccountApprovalAction} className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                    <input type="hidden" name="userId" value={account.userId} />
                    <label htmlFor={`notes-${account.userId}`} className="text-sm font-semibold text-[#0D2B45]">Notas internas de verificación</label>
                    <textarea
                      id={`notes-${account.userId}`}
                      name="notes"
                      defaultValue={account.verificationNotes ?? ""}
                      rows={4}
                      placeholder="Ej.: Hablé por WhatsApp, identidad confirmada y datos del alojamiento revisados."
                      className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-[#127D8B] focus:ring-2 focus:ring-[#127D8B]/20"
                    />
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button name="status" value="active" type="submit" className="inline-flex items-center gap-2 rounded-xl bg-[#127D8B] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0F6975]">
                        <CheckCircle2 className="h-4 w-4" /> Aprobar cuenta
                      </button>
                      <button name="status" value="suspended" type="submit" className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-50">
                        <UserX className="h-4 w-4" /> Suspender
                      </button>
                    </div>
                  </form>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </main>
  );
}
