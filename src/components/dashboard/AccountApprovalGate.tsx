import Link from "next/link";

import { startMercadoPagoSubscriptionCheckout } from "@/actions/mercadoPagoActions";
import { Clock3, MessageCircle, ShieldAlert } from "lucide-react";

import { getVerificationWhatsappHref } from "@/lib/accountApproval";

type AccountApprovalGateProps = {
  status: "pending" | "payment_pending" | "suspended";
  firstName: string;
  email: string | null;
  amountArs?: number | null;
  billingPeriod?: "monthly" | "annual" | null;
};

export function AccountApprovalGate({
  status,
  firstName,
  email,
  amountArs = null,
  billingPeriod = null,
}: AccountApprovalGateProps) {
  const whatsappHref = getVerificationWhatsappHref({ email, firstName });
  const isPending = status === "pending";
  const isPaymentPending = status === "payment_pending";
  const Icon = isPaymentPending ? Clock3 : isPending ? Clock3 : ShieldAlert;
  const formattedAmount = amountArs == null ? null : new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(amountArs);

  return (
    <main className="min-h-screen bg-[#F6F8FA] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8F6F6] text-[#127D8B]">
            <Icon className="h-6 w-6" />
          </div>

          <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-[#127D8B]">
            Verificación de cuenta
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#0D2B45]">
            {isPaymentPending
              ? `Hola, ${firstName}. Tu cuenta ya fue verificada.`
              : isPending
                ? `Hola, ${firstName}. Falta activar tu cuenta.`
                : "Tu cuenta está suspendida."}
          </h1>

          <p className="mt-4 text-base leading-7 text-slate-600">
            {isPaymentPending
              ? "Sólo falta completar el pago de tu plan. Cuando Mercado Pago confirme el cobro, Descubre habilitará tu cuenta automáticamente."
              : isPending
                ? "Antes de habilitar publicaciones, hacemos una verificación manual por WhatsApp. Esto nos ayuda a cuidar a quienes usan Descubre y reducir publicaciones fraudulentas."
                : "Por seguridad, tu cuenta no puede administrar ni crear publicaciones en este momento. Contactanos para revisar la situación."}
          </p>

          <div className="mt-7 rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <h2 className="font-semibold text-[#0D2B45]">
              {isPaymentPending ? "Tu plan está listo para activar" : "¿Qué hacemos por WhatsApp?"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {isPaymentPending
                ? `${formattedAmount ?? "Tu plan"}${billingPeriod ? ` / ${billingPeriod === "annual" ? "año" : "mes"}` : ""}. El pago se procesa de forma segura en Mercado Pago.`
                : "Confirmamos tus datos, el tipo de publicación que querés realizar y la información necesaria para validar tu identidad y tu relación con el alojamiento, comercio o servicio."}
            </p>
          </div>

          {isPaymentPending ? (
            <form action={startMercadoPagoSubscriptionCheckout} className="mt-7">
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center rounded-xl bg-[#009EE3] px-5 py-3 text-sm font-semibold text-white transition hover:brightness-95 sm:w-auto"
              >
                Pagar con Mercado Pago
              </button>
            </form>
          ) : whatsappHref ? (
            <Link
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-semibold text-white transition hover:brightness-95 sm:w-auto"
            >
              <MessageCircle className="h-5 w-5" />
              Verificar por WhatsApp
            </Link>
          ) : (
            <div className="mt-7 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              El WhatsApp de verificación todavía no está configurado. Agregá <code>NEXT_PUBLIC_DESCUBRE_WHATSAPP</code> al archivo de entorno.
            </div>
          )}

          <p className="mt-5 text-xs leading-5 text-slate-500">
            {isPaymentPending
              ? "No cierres ni repitas el pago si Mercado Pago ya lo aprobó. La confirmación puede demorar unos instantes."
              : "La activación es manual. Una vez aprobada la verificación, vas a continuar con el pago de tu plan."}
          </p>
        </div>
      </div>
    </main>
  );
}
