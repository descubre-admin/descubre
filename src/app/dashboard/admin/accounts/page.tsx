import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Search, ShieldCheck, Users } from "lucide-react";

import { getAssistedUsername } from "@/lib/assistedUsername";
import { AdminPlanForm } from "@/components/dashboard/AdminPlanForm";
import { AdminCategoryPermissionsForm } from "@/components/dashboard/AdminCategoryPermissionsForm";
import { getAllowedCategory, getPlanLimit } from "@/lib/planPermissions";
import { AccountReviewForm } from "@/components/dashboard/AccountReviewForm";
import { DeleteAccountForm } from "@/components/dashboard/DeleteAccountForm";
import { getPricingPlan } from "@/lib/pricing";
import { getCustomModuleLabel, parseCustomPlan } from "@/lib/customPlan";
import { createClient } from "@/lib/supabase/server";
import { getAccountApprovalRequests } from "@/services/accountApprovalService";

const validStatuses = new Set(["all", "pending", "payment_pending", "active", "suspended"]);

const formatArs = (value: number | null) =>
  value === null
    ? "—"
    : new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0,
      }).format(value);

type AdminAccountsPageProps = {
  searchParams: Promise<{
    message?: string;
    error?: string;
    status?: string;
    q?: string;
  }>;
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

  const [{ message, error, status = "all", q = "" }, accounts] = await Promise.all([
    searchParams,
    getAccountApprovalRequests(),
  ]);

  const selectedStatus = validStatuses.has(status) ? status : "all";
  const normalizedQuery = q.trim().toLocaleLowerCase("es-AR");
  const filteredAccounts = accounts.filter((account) => {
    const matchesStatus = selectedStatus === "all" || account.status === selectedStatus;
    if (!matchesStatus) return false;
    if (!normalizedQuery) return true;

    const haystack = `${account.firstName} ${account.lastName} ${account.email}`.toLocaleLowerCase("es-AR");
    return haystack.includes(normalizedQuery);
  });

  const statusCounts = {
    all: accounts.length,
    pending: accounts.filter((account) => account.status === "pending").length,
    payment_pending: accounts.filter((account) => account.status === "payment_pending").length,
    active: accounts.filter((account) => account.status === "active").length,
    suspended: accounts.filter((account) => account.status === "suspended").length,
  };

  const statusTabs = [
    ["all", "Todas"],
    ["pending", "Pendientes"],
    ["payment_pending", "Esperando pago"],
    ["active", "Activas"],
    ["suspended", "Suspendidas"],
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashboard/admin" className="inline-flex items-center gap-2 text-sm font-semibold text-[#127D8B] hover:text-[#0F6975]">
          <ArrowLeft className="h-4 w-4" /> Volver al panel
        </Link>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#127D8B]">Administración</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0D2B45] sm:text-4xl">Gestión de cuentas</h1>
            <p className="mt-2 max-w-2xl text-slate-600">
              Verificá usuarios, suspendé accesos cuando sea necesario y actualizá el plan acordado por WhatsApp.
            </p>
          </div>
          <Link href="/dashboard/admin/accounts/assisted" className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground">Crear cuenta con usuario</Link>
          <div className="rounded-2xl bg-white px-5 py-3 text-sm shadow-sm ring-1 ring-slate-200">
            <span className="font-bold text-[#0D2B45]">{statusCounts.pending}</span> pendientes
          </div>
        </div>
      </div>

      {message ? <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{message}</div> : null}
      {error ? <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div> : null}

      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap gap-2">
            {statusTabs.map(([value, label]) => {
              const isActive = selectedStatus === value;
              const params = new URLSearchParams();
              if (value !== "all") params.set("status", value);
              if (q.trim()) params.set("q", q.trim());
              const href = params.size ? `/dashboard/admin/accounts?${params.toString()}` : "/dashboard/admin/accounts";

              return (
                <Link
                  key={value}
                  href={href}
                  className={`rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
                    isActive ? "bg-[#127D8B] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {label} <span className="ml-1 opacity-75">{statusCounts[value]}</span>
                </Link>
              );
            })}
          </div>

          <form className="flex w-full gap-2 xl:w-auto" action="/dashboard/admin/accounts">
            {selectedStatus !== "all" ? <input type="hidden" name="status" value={selectedStatus} /> : null}
            <div className="relative min-w-0 flex-1 xl:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                name="q"
                defaultValue={q}
                placeholder="Buscar nombre o email"
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#127D8B] focus:ring-2 focus:ring-[#127D8B]/20"
              />
            </div>
            <button type="submit" className="rounded-xl bg-[#0D2B45] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#123A5C]">
              Buscar
            </button>
          </form>
        </div>
      </section>

      <div className="space-y-4">
        {filteredAccounts.length === 0 ? (
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            {accounts.length === 0 ? <ShieldCheck className="mx-auto h-9 w-9 text-[#127D8B]" /> : <Users className="mx-auto h-9 w-9 text-slate-400" />}
            <p className="mt-3 font-semibold text-[#0D2B45]">
              {accounts.length === 0 ? "No hay cuentas para revisar." : "No encontramos cuentas con esos filtros."}
            </p>
          </div>
        ) : filteredAccounts.map((account) => {
          const username = getAssistedUsername(account.email);
          const plan = account.planId ? getPricingPlan(account.planId) : null;
          const customModules = parseCustomPlan(account.customPlanConfig ?? undefined);
          return (
            <article key={account.userId} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-[#0D2B45]">{account.firstName} {account.lastName}</h2>
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      account.status === "pending" ? "bg-amber-100 text-amber-800" :
                      account.status === "payment_pending" ? "bg-sky-100 text-sky-800" :
                      account.status === "active" ? "bg-emerald-100 text-emerald-800" :
                      "bg-red-100 text-red-800"
                    }`}>
                      {account.status === "pending" ? "Pendiente" : account.status === "payment_pending" ? "Esperando pago" : account.status === "active" ? "Activa" : "Suspendida"}
                    </span>
                  </div>
                  <p className="mt-2 break-all text-sm text-slate-600">{username ? `Usuario: ${username}` : account.email}</p>
                  {username && <Link href={`/dashboard/admin/accounts/assisted?account=${account.userId}`} className="mt-2 inline-block text-sm font-semibold text-primary">Restablecer contraseña</Link>}

                  <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2 xl:grid-cols-1">
                    <div>
                      <dt className="text-slate-500">{customModules ? "Plan solicitado" : "Plan actual"}</dt>
                      <dd className="font-semibold text-[#0D2B45]">
                        {customModules
                          ? customModules.map((module) => `${getCustomModuleLabel(module.type)}${module.units > 1 ? ` × ${module.units}` : ""}`).join(" · ")
                          : plan?.title ?? "Sin plan"}
                      </dd>
                    </div>
                    <div><dt className="text-slate-500">Facturación</dt><dd className="font-semibold text-[#0D2B45]">{account.billingPeriod === "annual" ? "Anual" : account.billingPeriod === "monthly" ? "Mensual" : "—"}</dd></div>
                    {customModules ? (
                      <div>
                        <dt className="text-slate-500">Monto solicitado</dt>
                        <dd className="font-semibold text-[#0D2B45]">
                          {account.billingPeriod === "annual"
                            ? `${formatArs(account.customPlanAnnualPriceArs)} / año`
                            : `${formatArs(account.customPlanMonthlyPriceArs)} / mes`}
                        </dd>
                      </div>
                    ) : null}
                    <div><dt className="text-slate-500">Registro</dt><dd className="font-semibold text-[#0D2B45]">{new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" }).format(new Date(account.createdAt))}</dd></div>
                    {account.verifiedAt ? (
                      <div><dt className="text-slate-500">Verificada</dt><dd className="font-semibold text-[#0D2B45]">{new Intl.DateTimeFormat("es-AR", { dateStyle: "medium" }).format(new Date(account.verifiedAt))}</dd></div>
                    ) : null}
                  </dl>
                </div>

                <div className="grid gap-4 2xl:grid-cols-2">
                  {customModules ? (
                    <div className="rounded-2xl border border-[#127D8B]/20 bg-[#EAF7F7] p-4">
                      <p className="text-sm font-semibold text-[#0D2B45]">Plan a medida protegido</p>
                      <p className="mt-1 text-xs leading-5 text-slate-600">
                        Esta cuenta usa el nuevo configurador. No la edites con los planes antiguos: aprobá la cuenta sólo después de verificar módulos, cantidad y monto.
                      </p>
                    </div>
                  ) : (
                    <AdminPlanForm
                      userId={account.userId}
                      currentPlanId={account.planId}
                      currentBillingPeriod={account.billingPeriod}
                    />
                  )}
                  {!customModules ? (
                    <AdminCategoryPermissionsForm
                      userId={account.userId}
                      currentPermissions={account.categoryPermissions}
                      primaryCategory={getAllowedCategory(account.planId)}
                      primaryPlanLimit={getPlanLimit(account.planId)}
                    />
                  ) : null}
                  <AccountReviewForm
                    userId={account.userId}
                    userName={`${account.firstName} ${account.lastName}`.trim() || account.email}
                    verificationNotes={account.verificationNotes}
                  />
                  <DeleteAccountForm
                    userId={account.userId}
                    userName={`${account.firstName} ${account.lastName}`.trim() || account.email}
                  />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
