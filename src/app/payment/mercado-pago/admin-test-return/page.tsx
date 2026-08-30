import Link from "next/link";

export default function MercadoPagoAdminTestReturnPage() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl items-center px-4 py-10">
      <div className="w-full rounded-3xl border border-border bg-card p-6 text-center shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
          Mercado Pago
        </p>
        <h1 className="mt-2 text-2xl font-bold text-foreground">
          Volviste del checkout
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Ahora verificá el evento en Webhooks y los logs de Vercel. Esta prueba
          no modifica ninguna cuenta ni plan de Descubre.
        </p>
        <Link
          href="/dashboard/admin/mercado-pago-test"
          className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground"
        >
          Volver a la prueba
        </Link>
      </div>
    </main>
  );
}
