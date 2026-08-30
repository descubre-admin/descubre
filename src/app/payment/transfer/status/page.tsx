import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, Clock3, Home, LogOut, MessageCircle } from "lucide-react";

import { logout } from "@/actions/authActions";
import { getVerificationWhatsappHref } from "@/lib/accountApproval";
import { createClient } from "@/lib/supabase/server";
import { getPendingBankTransfer } from "@/services/bankTransferService";

function formatPrice(value: number) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
  }).format(value);
}

export default async function BankTransferStatusPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("first_name, account_status")
    .eq("id", user.id)
    .maybeSingle<{ first_name: string; account_status: string }>();

  if (profile?.account_status === "active") redirect("/dashboard");

  const pending = await getPendingBankTransfer(user.id);
  if (!pending) redirect("/dashboard");

  const whatsappHref = getVerificationWhatsappHref({
    email: user.email ?? null,
    firstName: profile?.first_name?.trim() || "Usuario",
  });

  return (
    <main className="min-h-screen bg-background px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-xl">
        <div className="rounded-3xl border border-border bg-card p-7 shadow-sm sm:p-9">
          <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <CheckCircle2 className="size-6" />
          </div>

          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Pago informado
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
            Recibimos tu aviso de transferencia
          </h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            Ahora estamos verificando que el pago se haya acreditado. No necesitás volver a transferir ni informar el pago otra vez.
          </p>

          <div className="mt-7 rounded-2xl border border-border bg-muted/40 p-5">
            <div className="flex items-center gap-3">
              <Clock3 className="size-5 text-primary" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-muted-foreground">Estado</p>
                <p className="mt-1 font-bold text-foreground">En revisión</p>
              </div>
            </div>
            <dl className="mt-5 space-y-3 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Monto informado</dt>
                <dd className="font-bold text-foreground">{formatPrice(pending.amountArs)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Informado</dt>
                <dd className="font-semibold text-foreground">
                  {new Intl.DateTimeFormat("es-AR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(pending.reportedAt))}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 rounded-2xl border border-primary/20 bg-primary/5 p-4 text-sm leading-6 text-muted-foreground">
            Cuando confirmemos el ingreso, tu cuenta se activará. Si volvés a iniciar sesión antes de eso, vas a seguir viendo este estado de revisión.
          </div>

          {whatsappHref ? (
            <Link href={whatsappHref} target="_blank" rel="noreferrer"
              className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted">
              <MessageCircle className="size-4" />
              Consultar por WhatsApp
            </Link>
          ) : null}

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <Link href="/" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted">
              <Home className="size-4" /> Volver al inicio
            </Link>
            <form action={logout}>
              <button type="submit" className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition hover:bg-muted">
                <LogOut className="size-4" /> Cerrar sesión
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
