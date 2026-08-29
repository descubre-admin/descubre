import Link from "next/link";
import { CheckCircle2, Clock3 } from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { getLatestSubscription } from "@/services/subscriptionService";

export const dynamic = "force-dynamic";

export default async function MercadoPagoReturnPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const subscription = user ? await getLatestSubscription(user.id) : null;
  const active = subscription?.status === "active";
  const Icon = active ? CheckCircle2 : Clock3;

  return (
    <main className="min-h-screen bg-background px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-xl rounded-3xl border border-border bg-card p-7 text-center shadow-sm sm:p-10">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Icon className="size-7" />
        </span>
        <h1 className="mt-5 text-2xl font-bold text-foreground">
          {active ? "Pago confirmado" : "Estamos confirmando tu pago"}
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {active
            ? "Tu suscripción de Descubre ya está activa."
            : "Mercado Pago puede demorar unos instantes en enviarnos la confirmación. No vuelvas a pagar: actualizá el panel en unos segundos."}
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground"
        >
          Ir al panel
        </Link>
      </div>
    </main>
  );
}
