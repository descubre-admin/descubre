import Link from "next/link";
import { redirect } from "next/navigation";
import { Building2, CheckCircle2 } from "lucide-react";

import { reportBankTransferPayment } from "@/actions/bankTransferActions";
import { createClient } from "@/lib/supabase/server";
import { getLatestSubscription } from "@/services/subscriptionService";

function formatPrice(value: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}

export default async function BankTransferPaymentPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: profile }, subscription] = await Promise.all([
    supabase.from("profiles").select("account_status").eq("id", user.id)
      .maybeSingle<{ account_status: string }>(),
    getLatestSubscription(user.id),
  ]);

  if (profile?.account_status !== "payment_pending" || !subscription) {
    redirect("/dashboard");
  }

  const alias = process.env.BANK_TRANSFER_ALIAS?.trim();
  const cbu = process.env.BANK_TRANSFER_CBU?.trim();
  const holder = process.env.BANK_TRANSFER_HOLDER?.trim();
  const bank = process.env.BANK_TRANSFER_BANK?.trim();

  return (
    <main className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-xl">
        <Link href="/dashboard" className="text-sm font-semibold text-primary">← Volver</Link>
        <div className="mt-5 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Building2 className="size-6" />
          </div>
          <h1 className="mt-5 text-2xl font-bold text-foreground">Pagar por transferencia</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Transferí el importe exacto y después avisános desde esta misma pantalla.
          </p>

          <div className="mt-6 rounded-2xl bg-muted/40 p-5">
            <p className="text-sm text-muted-foreground">Importe a transferir</p>
            <p className="mt-1 text-3xl font-black text-foreground">{formatPrice(subscription.amountArs)}</p>
          </div>

          {alias || cbu ? (
            <dl className="mt-5 space-y-3 rounded-2xl border border-border p-5 text-sm">
              {holder ? <div><dt className="text-muted-foreground">Titular</dt><dd className="mt-1 font-semibold text-foreground">{holder}</dd></div> : null}
              {bank ? <div><dt className="text-muted-foreground">Banco / billetera</dt><dd className="mt-1 font-semibold text-foreground">{bank}</dd></div> : null}
              {alias ? <div><dt className="text-muted-foreground">Alias</dt><dd className="mt-1 break-all font-semibold text-foreground">{alias}</dd></div> : null}
              {cbu ? <div><dt className="text-muted-foreground">CBU / CVU</dt><dd className="mt-1 break-all font-semibold text-foreground">{cbu}</dd></div> : null}
            </dl>
          ) : (
            <div className="mt-5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-900 dark:text-amber-100">
              Los datos bancarios todavía no están configurados. Contactanos antes de transferir.
            </div>
          )}

          <div className="mt-5 rounded-2xl border border-border bg-background p-4 text-sm leading-6 text-muted-foreground">
            <strong className="text-foreground">Importante:</strong> tu cuenta se activa cuando verifiquemos que la transferencia ingresó. En pagos mensuales, la transferencia no se renueva automáticamente.
          </div>

          <form action={reportBankTransferPayment} className="mt-6">
            <button type="submit" disabled={!alias && !cbu}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50">
              <CheckCircle2 className="size-4" />
              Ya hice la transferencia
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
