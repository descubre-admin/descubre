import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, WalletCards } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { getAdminFinanceOverview } from "@/services/adminFinanceService";

function money(value: number | null) {
  return value == null ? "—" : new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(value);
}
function date(value: string | null) {
  return value ? new Intl.DateTimeFormat("es-AR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(value)) : "—";
}
function provider(value: string) {
  if (value === "mercado_pago") return "Mercado Pago";
  if (value === "bank_transfer") return "Transferencia";
  return "Manual";
}

export default async function AdminSubscriptionsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("role, account_status").eq("id", user.id)
    .maybeSingle<{ role: "owner" | "admin"; account_status: string }>();
  if (profile?.role !== "admin" || profile.account_status !== "active") redirect("/dashboard");

  const [{ status = "all", q = "" }, overview] = await Promise.all([searchParams, getAdminFinanceOverview()]);
  const query = q.trim().toLocaleLowerCase("es-AR");
  const rows = overview.subscriptions.filter((item) => {
    if (status !== "all" && item.status !== status) return false;
    if (!query) return true;
    return `${item.userName} ${item.email}`.toLocaleLowerCase("es-AR").includes(query);
  });

  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashboard/admin" className="inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft className="h-4 w-4" /> Volver al panel</Link>
        <h1 className="mt-4 text-3xl font-bold text-foreground">Suscripciones</h1>
        <p className="mt-2 text-muted-foreground">Controlá estado, monto, medio de pago y próxima renovación.</p>
      </div>

      <form className="grid gap-3 rounded-2xl border border-border bg-card p-4 sm:grid-cols-[1fr_180px_auto]">
        <input name="q" defaultValue={q} placeholder="Buscar cliente o email" className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/20" />
        <select name="status" defaultValue={status} className="rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground">
          <option value="all">Todos los estados</option>
          <option value="pending">Pendiente</option>
          <option value="active">Activa</option>
          <option value="past_due">Pago vencido</option>
          <option value="paused">Pausada</option>
          <option value="canceled">Cancelada</option>
          <option value="expired">Vencida</option>
        </select>
        <button className="rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground">Filtrar</button>
      </form>

      {rows.length === 0 ? (
        <div className="rounded-3xl border border-border bg-card p-10 text-center">
          <WalletCards className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-semibold text-foreground">No encontramos suscripciones.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Cliente</th><th className="px-4 py-3">Estado</th><th className="px-4 py-3">Pago</th>
                  <th className="px-4 py-3">Importe</th><th className="px-4 py-3">Modalidad</th><th className="px-4 py-3">Renovación</th><th className="px-4 py-3">Cambio programado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((item) => (
                  <tr key={item.id} className="hover:bg-muted/20">
                    <td className="px-4 py-4"><p className="font-semibold text-foreground">{item.userName}</p><p className="text-xs text-muted-foreground">{item.email}</p></td>
                    <td className="px-4 py-4"><span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-foreground">{item.status}</span></td>
                    <td className="px-4 py-4 text-foreground">{provider(item.provider)}</td>
                    <td className="px-4 py-4 font-bold text-foreground">{money(item.amountArs)}</td>
                    <td className="px-4 py-4 text-foreground">{item.billingPeriod === "annual" ? "Anual" : "Mensual"}</td>
                    <td className="px-4 py-4 text-foreground">{date(item.currentPeriodEnd)}</td>
                    <td className="px-4 py-4">{item.changeEffectiveAt ? <div><p className="font-semibold text-primary">{date(item.changeEffectiveAt)}</p><p className="text-xs text-muted-foreground">{money(item.nextAmountArs)}</p></div> : <span className="text-muted-foreground">—</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
