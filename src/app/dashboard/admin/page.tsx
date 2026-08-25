import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  CirclePause,
  Clock3,
  ShieldCheck,
  Users,
  WalletCards,
  Lightbulb,
  Tags,
} from "lucide-react";

import { getPricingPlan } from "@/lib/pricing";
import { createClient } from "@/lib/supabase/server";
import { getAccountApprovalRequests } from "@/services/accountApprovalService";

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle<{ role: "owner" | "admin" }>();

  if (profile?.role !== "admin") redirect("/dashboard");

  const accounts = await getAccountApprovalRequests();
  const pending = accounts.filter((account) => account.status === "pending");
  const active = accounts.filter((account) => account.status === "active");
  const suspended = accounts.filter((account) => account.status === "suspended");
  const withoutPlan = accounts.filter((account) => !account.planId);

  const planCounts = new Map<string, number>();
  for (const account of accounts) {
    if (!account.planId) continue;
    planCounts.set(account.planId, (planCounts.get(account.planId) ?? 0) + 1);
  }

  const cards = [
    { label: "Cuentas", value: accounts.length, helper: "usuarios registrados", icon: Users },
    { label: "Pendientes", value: pending.length, helper: "esperando verificación", icon: Clock3 },
    { label: "Activas", value: active.length, helper: "cuentas habilitadas", icon: CheckCircle2 },
    { label: "Suspendidas", value: suspended.length, helper: "sin acceso operativo", icon: CirclePause },
  ];

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl bg-[#0D2B45] p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#7FE0DC]">
              <ShieldCheck className="h-4 w-4" /> Administración
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Panel de control de Descubre</h1>
            <p className="mt-3 text-sm leading-6 text-white/70 sm:text-base">
              Controlá altas, verificaciones y planes comerciales desde un solo lugar. Los pagos y cambios siguen coordinándose manualmente por WhatsApp.
            </p>
          </div>

          <Link
            href="/dashboard/admin/accounts"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2CB7B2] px-4 py-3 text-sm font-bold text-[#0D2B45] transition hover:bg-[#55CBC7]"
          >
            Gestionar cuentas
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(({ label, value, helper, icon: Icon }) => (
          <article key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-slate-500">{label}</p>
                <p className="mt-2 text-3xl font-bold tracking-tight text-[#0D2B45]">{value}</p>
                <p className="mt-1 text-xs text-slate-500">{helper}</p>
              </div>
              <div className="rounded-xl bg-[#EAF7F7] p-2.5 text-[#127D8B]">
                <Icon className="h-5 w-5" />
              </div>
            </div>
          </article>
        ))}
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-[#EAF7F7] p-2.5 text-[#127D8B]">
              <Tags className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#127D8B]">Contenido</p>
              <h2 className="text-xl font-bold text-[#0D2B45]">Rubros de publicaciones</h2>
              <p className="mt-1 text-sm text-slate-600">
                Creá y administrá los rubros disponibles para alojamientos, comercios y servicios.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/admin/rubrics"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0D2B45] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#123A5C]"
          >
            Administrar rubros
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="rounded-3xl border border-[#B9E6E3] bg-[#F0FBFA] p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3"><div className="rounded-xl bg-white p-2.5 text-[#127D8B]"><Lightbulb className="h-5 w-5" /></div><div><p className="text-sm font-semibold text-[#127D8B]">Comunidad</p><h2 className="text-xl font-bold text-[#0D2B45]">Ideas, roadmap y novedades</h2><p className="mt-1 text-sm text-slate-600">Moderá propuestas de clientes, definí prioridades y publicá novedades de Descubre.</p></div></div>
          <Link href="/dashboard/admin/community" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#127D8B] px-4 py-2.5 text-sm font-bold text-white">Administrar comunidad <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-[#127D8B]">Prioridad</p>
              <h2 className="mt-1 text-xl font-bold text-[#0D2B45]">Cuentas pendientes de revisión</h2>
            </div>
            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">{pending.length}</span>
          </div>

          <div className="mt-5 divide-y divide-slate-100">
            {pending.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">No hay cuentas pendientes en este momento.</div>
            ) : pending.slice(0, 5).map((account) => {
              const plan = account.planId ? getPricingPlan(account.planId) : null;
              return (
                <div key={account.userId} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#0D2B45]">{account.firstName} {account.lastName}</p>
                    <p className="truncate text-sm text-slate-500">{account.email}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">{plan?.title ?? "Sin plan"}</span>
                    <Link href="/dashboard/admin/accounts?status=pending" className="text-sm font-semibold text-[#127D8B] hover:text-[#0F6975]">Revisar</Link>
                  </div>
                </div>
              );
            })}
          </div>
        </article>

        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#EAF7F7] p-2.5 text-[#127D8B]"><WalletCards className="h-5 w-5" /></div>
            <div>
              <p className="text-sm font-semibold text-[#127D8B]">Comercial</p>
              <h2 className="text-xl font-bold text-[#0D2B45]">Planes elegidos</h2>
            </div>
          </div>

          <div className="mt-5 space-y-3">
            {[...planCounts.entries()].sort((a, b) => b[1] - a[1]).map(([planId, count]) => (
              <div key={planId} className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                <span className="text-sm font-medium text-slate-700">{getPricingPlan(planId)?.title ?? planId}</span>
                <span className="text-sm font-bold text-[#0D2B45]">{count}</span>
              </div>
            ))}
            {withoutPlan.length > 0 ? (
              <div className="flex items-center justify-between rounded-xl bg-amber-50 px-4 py-3">
                <span className="text-sm font-medium text-amber-800">Sin plan asignado</span>
                <span className="text-sm font-bold text-amber-900">{withoutPlan.length}</span>
              </div>
            ) : null}
            {accounts.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">Todavía no hay datos comerciales.</p> : null}
          </div>
        </article>
      </section>
    </div>
  );
}
