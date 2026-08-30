import Link from "next/link";
import { redirect } from "next/navigation";

import { startAdminMercadoPagoVerification } from "@/actions/mercadoPagoAdminTestActions";
import { createClient } from "@/lib/supabase/server";

export default async function MercadoPagoAdminTestPage() {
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

  return (
    <section className="mx-auto max-w-xl py-8">
      <Link href="/dashboard/admin/accounts" className="text-sm font-semibold text-primary">
        ← Volver
      </Link>

      <div className="mt-5 rounded-3xl border border-border bg-card p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
          Verificación técnica
        </p>
        <h1 className="mt-2 text-2xl font-bold text-foreground">
          Probar Mercado Pago con $100
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Esta prueba es exclusiva para administradores. No modifica tu rol, tu estado,
          los planes de Descubre ni los permisos de ningún cliente.
        </p>

        <div className="mt-5 rounded-2xl bg-muted/40 p-4">
          <p className="text-sm text-muted-foreground">Importe real de prueba</p>
          <p className="mt-1 text-3xl font-black text-foreground">$100</p>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            Mercado Pago creará una suscripción mensual real. Después de comprobar
            checkout y webhook, cancelala para evitar una renovación futura.
          </p>
        </div>

        <form action={startAdminMercadoPagoVerification} className="mt-6">
          <button
            type="submit"
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition hover:opacity-90"
          >
            Pagar $100 con Mercado Pago
          </button>
        </form>
      </div>
    </section>
  );
}
