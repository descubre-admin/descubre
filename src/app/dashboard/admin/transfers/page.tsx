import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Banknote, CheckCircle2, XCircle } from "lucide-react";

import { reviewBankTransferAction } from "@/actions/adminFinanceActions";
import { createClient } from "@/lib/supabase/server";
import { getAdminFinanceOverview } from "@/services/adminFinanceService";

function money(value: number) {
  return new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(value);
}
function date(value: string | null) {
  return value ? new Intl.DateTimeFormat("es-AR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value)) : "—";
}

export default async function AdminTransfersPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string; error?: string; status?: string }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("role, account_status").eq("id", user.id)
    .maybeSingle<{ role: "owner" | "admin"; account_status: string }>();
  if (profile?.role !== "admin" || profile.account_status !== "active") redirect("/dashboard");

  const [{ message, error, status = "pending_review" }, overview] = await Promise.all([
    searchParams,
    getAdminFinanceOverview(),
  ]);

  const valid = new Set(["all", "pending_review", "approved", "rejected"]);
  const selected = valid.has(status) ? status : "pending_review";
  const rows = overview.transfers.filter((item) => selected === "all" || item.status === selected);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/dashboard/admin" className="inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft className="h-4 w-4" /> Volver al panel</Link>
        <h1 className="mt-4 text-3xl font-bold text-foreground">Transferencias</h1>
        <p className="mt-2 text-muted-foreground">Confirmá el ingreso antes de activar una cuenta.</p>
      </div>

      {message ? <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200">{message}</div> : null}
      {error ? <div className="rounded-2xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div> : null}

      <div className="flex flex-wrap gap-2">
        {[
          ["pending_review", "Pendientes"],
          ["approved", "Confirmadas"],
          ["rejected", "Rechazadas"],
          ["all", "Todas"],
        ].map(([value, label]) => (
          <Link key={value} href={`/dashboard/admin/transfers?status=${value}`}
            className={`rounded-xl px-3.5 py-2 text-sm font-semibold ${selected === value ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:text-foreground"}`}>
            {label}
          </Link>
        ))}
      </div>

      {rows.length === 0 ? (
        <div className="rounded-3xl border border-border bg-card p-10 text-center">
          <Banknote className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 font-semibold text-foreground">No hay transferencias en esta sección.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((item) => (
            <article key={item.id} className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
              <div className="grid gap-5 lg:grid-cols-[1fr_auto]">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-bold text-foreground">{item.userName}</h2>
                    <span className="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">{item.status.replace("_", " ")}</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{item.email}</p>
                  <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
                    <div><p className="text-muted-foreground">Monto</p><p className="mt-1 font-black text-foreground">{money(item.amountArs)}</p></div>
                    <div><p className="text-muted-foreground">Informada</p><p className="mt-1 font-semibold text-foreground">{date(item.reportedAt)}</p></div>
                    <div><p className="text-muted-foreground">Revisada</p><p className="mt-1 font-semibold text-foreground">{date(item.reviewedAt)}</p></div>
                  </div>
                </div>

                {item.status === "pending_review" ? (
                  <form action={reviewBankTransferAction} className="min-w-[260px] rounded-2xl border border-border bg-muted/30 p-4">
                    <input type="hidden" name="requestId" value={item.id} />
                    <label className="text-xs font-semibold text-muted-foreground">Nota interna opcional</label>
                    <textarea name="notes" rows={2} className="mt-2 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:ring-2 focus:ring-primary/20" placeholder="Ej.: acreditado en cuenta." />
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button name="status" value="approved" className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-sm font-bold text-primary-foreground">
                        <CheckCircle2 className="h-4 w-4" /> Confirmar
                      </button>
                      <button name="status" value="rejected" className="inline-flex items-center justify-center gap-2 rounded-xl border border-destructive/30 px-3 py-2.5 text-sm font-bold text-destructive hover:bg-destructive/10">
                        <XCircle className="h-4 w-4" /> Rechazar
                      </button>
                    </div>
                  </form>
                ) : item.reviewNotes ? (
                  <div className="max-w-xs rounded-2xl bg-muted/40 p-4 text-sm text-muted-foreground">{item.reviewNotes}</div>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
