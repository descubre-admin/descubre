import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Banknote,
  CalendarClock,
  CheckCircle2,
  CircleDollarSign,
  Clock3,
  CreditCard,
  ShieldCheck,
  Tags,
  Users,
  WalletCards,
  Lightbulb,
  MapPin,
  AlertCircle,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { getAdminFinanceOverview } from "@/services/adminFinanceService";

function formatArs(value: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: string | null) {
  return value
    ? new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(value))
    : "—";
}

export default async function AdminDashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, account_status")
    .eq("id", user.id)
    .maybeSingle<{ role: "owner" | "admin"; account_status: string }>();

  if (profile?.role !== "admin" || profile.account_status !== "active") {
    redirect("/dashboard");
  }

  const overview = await getAdminFinanceOverview();
  const pendingTransfers = overview.transfers.filter((item) => item.status === "pending_review");
  const recentSubscriptions = overview.subscriptions.slice(0, 6);

  const cards = [
    { label: "Cuentas activas", value: String(overview.activeAccounts), helper: `${overview.totalAccounts} registradas`, icon: CheckCircle2 },
    { label: "Esperando verificación", value: String(overview.pendingVerification), helper: "requieren revisión", icon: Clock3 },
    { label: "Esperando pago", value: String(overview.waitingPayment), helper: "verificadas sin activar", icon: CreditCard },
    { label: "Transferencias", value: String(overview.transferPending), helper: "pendientes de revisar", icon: Banknote },
    { label: "Ingresos mensuales", value: formatArs(overview.estimatedMonthlyRevenueArs), helper: "estimado recurrente", icon: CircleDollarSign },
    { label: "Renuevan en 30 días", value: String(overview.renewalsNext30Days), helper: "suscripciones activas", icon: CalendarClock },
  ];

  return (
    <div className="space-y-7">
      <section className="overflow-hidden rounded-3xl bg-[#0D2B45] p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#7FE0DC]">
              <ShieldCheck className="h-4 w-4" /> Administración
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Control general de Descubre</h1>
            <p className="mt-3 text-sm leading-6 text-white/70 sm:text-base">
              Cuentas, pagos, transferencias, suscripciones y renovaciones en un solo panel.
            </p>
          </div>
          <Link href="/dashboard/admin/accounts" className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2CB7B2] px-4 py-3 text-sm font-bold text-[#0D2B45] transition hover:brightness-105">
            Gestionar cuentas <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(({ label, value, helper, icon: Icon }) => (
          <article key={label} className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="text-sm font-medium text-muted-foreground">{label}</p>
                <p className="mt-2 break-words text-2xl font-black tracking-tight text-foreground sm:text-3xl">{value}</p>
                <p className="mt-1 text-xs text-muted-foreground">{helper}</p>
              </div>
              <div className="rounded-xl bg-primary/10 p-2.5 text-primary"><Icon className="h-5 w-5" /></div>
            </div>
          </article>
        ))}
      </section>

      {(overview.transferPending > 0 || overview.pendingVerification > 0 || overview.pastDueSubscriptions > 0) ? (
        <section className="rounded-3xl border border-amber-500/30 bg-amber-500/10 p-5">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 text-amber-600 dark:text-amber-400" />
            <div>
              <h2 className="font-bold text-foreground">Hay tareas que requieren atención</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {overview.pendingVerification} verificaciones · {overview.transferPending} transferencias · {overview.pastDueSubscriptions} pagos vencidos.
              </p>
            </div>
          </div>
        </section>
      ) : null}

      <section className="grid gap-5 lg:grid-cols-2 xl:grid-cols-4">
        {[
          { href: "/dashboard/admin/accounts", title: "Cuentas", text: "Verificar, suspender y revisar planes.", icon: Users },
          { href: "/dashboard/admin/transfers", title: "Transferencias", text: "Confirmar o rechazar pagos informados.", icon: Banknote },
          { href: "/dashboard/admin/subscriptions", title: "Suscripciones", text: "Montos, vencimientos, medios de pago y estados.", icon: WalletCards },
          { href: "/dashboard/admin/localidades", title: "Localidades", text: "Agregar localidades al catálogo público.", icon: MapPin },
          { href: "/dashboard/admin/rubrics", title: "Rubros", text: "Administrar categorías de publicaciones.", icon: Tags },
        ].map(({ href, title, text, icon: Icon }) => (
          <Link key={href} href={href} className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition hover:border-primary/40">
            <div className="flex items-center justify-between">
              <div className="rounded-xl bg-primary/10 p-2.5 text-primary"><Icon className="h-5 w-5" /></div>
              <ArrowRight className="h-4 w-4 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-primary" />
            </div>
            <h2 className="mt-4 font-bold text-foreground">{title}</h2>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{text}</p>
          </Link>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.05fr_.95fr]">
        <article className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-primary">Prioridad</p>
              <h2 className="mt-1 text-xl font-bold text-foreground">Transferencias por revisar</h2>
            </div>
            <Link href="/dashboard/admin/transfers" className="text-sm font-semibold text-primary">Ver todas</Link>
          </div>
          <div className="mt-5 divide-y divide-border">
            {pendingTransfers.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">No hay transferencias pendientes.</p>
            ) : pendingTransfers.slice(0, 5).map((item) => (
              <div key={item.id} className="flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-foreground">{item.userName}</p>
                  <p className="text-sm text-muted-foreground">{item.email} · {formatDate(item.reportedAt)}</p>
                </div>
                <p className="font-black text-foreground">{formatArs(item.amountArs)}</p>
              </div>
            ))}
          </div>
        </article>

        <article className="rounded-3xl border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-primary">Suscripciones</p>
              <h2 className="mt-1 text-xl font-bold text-foreground">Últimos movimientos</h2>
            </div>
            <Link href="/dashboard/admin/subscriptions" className="text-sm font-semibold text-primary">Ver todas</Link>
          </div>
          <div className="mt-5 divide-y divide-border">
            {recentSubscriptions.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">Todavía no hay suscripciones.</p>
            ) : recentSubscriptions.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4 py-4">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-foreground">{item.userName}</p>
                  <p className="text-xs text-muted-foreground">{item.provider.replace("_", " ")} · {item.status}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-foreground">{formatArs(item.amountArs)}</p>
                  <p className="text-xs text-muted-foreground">{item.billingPeriod === "annual" ? "anual" : "mensual"}</p>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="rounded-3xl border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-primary/10 p-2.5 text-primary"><Lightbulb className="h-5 w-5" /></div>
            <div>
              <p className="text-sm font-semibold text-primary">Comunidad</p>
              <h2 className="text-xl font-bold text-foreground">Ideas, roadmap y novedades</h2>
              <p className="mt-1 text-sm text-muted-foreground">Moderá propuestas y publicá novedades de Descubre.</p>
            </div>
          </div>
          <Link href="/dashboard/admin/community" className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-bold text-foreground hover:bg-muted">
            Administrar comunidad <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
