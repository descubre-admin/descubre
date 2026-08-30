import { createHmac, timingSafeEqual } from "node:crypto";

const MERCADO_PAGO_API = "https://api.mercadopago.com";

function getAccessToken(): string {
  const value = process.env.MERCADOPAGO_ACCESS_TOKEN?.trim();
  if (!value) throw new Error("MERCADOPAGO_ACCESS_TOKEN_NOT_CONFIGURED");
  return value;
}

function getWebhookSecret(): string {
  const value = process.env.MERCADOPAGO_WEBHOOK_SECRET?.trim();
  if (!value) throw new Error("MERCADOPAGO_WEBHOOK_SECRET_NOT_CONFIGURED");
  return value;
}

async function mercadoPagoRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${MERCADO_PAGO_API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${getAccessToken()}`,
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    console.error("Mercado Pago API error:", response.status, payload);
    throw new Error(`MERCADO_PAGO_${response.status}`);
  }

  return payload as T;
}

export type MercadoPagoPreapproval = {
  id: string;
  status: "pending" | "authorized" | "paused" | "cancelled" | string;
  init_point?: string | null;
  external_reference?: string | null;
  payer_id?: number | string | null;
  next_payment_date?: string | null;
  date_created?: string | null;
  auto_recurring?: {
    frequency?: number;
    frequency_type?: string;
    transaction_amount?: number;
    currency_id?: string;
  } | null;
};

export type MercadoPagoAuthorizedPayment = {
  id: number | string;
  preapproval_id?: string | null;
  external_reference?: string | null;
  debit_date?: string | null;
  transaction_amount?: number | string | null;
  payment?: {
    id?: number | string;
    status?: string;
    status_detail?: string;
  } | null;
};

export type MercadoPagoPayment = {
  id: number | string;
  status?: string;
  status_detail?: string;
  external_reference?: string | null;
  date_approved?: string | null;
  date_created?: string | null;
  payer?: { id?: number | string | null } | null;
};

export async function createMercadoPagoSubscription(input: {
  payerEmail: string;
  amountArs: number;
  billingPeriod: "monthly" | "annual";
  externalReference: string;
  backUrl: string;
}): Promise<MercadoPagoPreapproval> {
  const frequency = input.billingPeriod === "annual" ? 12 : 1;

  return mercadoPagoRequest<MercadoPagoPreapproval>("/preapproval", {
    method: "POST",
    body: JSON.stringify({
      reason: "Descubre - Plan a medida",
      external_reference: input.externalReference,
      payer_email: input.payerEmail,
      auto_recurring: {
        frequency,
        frequency_type: "months",
        transaction_amount: input.amountArs,
        currency_id: "ARS",
      },
      back_url: input.backUrl,
      status: "pending",
    }),
  });
}

export function getMercadoPagoPreapproval(id: string) {
  return mercadoPagoRequest<MercadoPagoPreapproval>(`/preapproval/${encodeURIComponent(id)}`);
}

export function getMercadoPagoAuthorizedPayment(id: string) {
  return mercadoPagoRequest<MercadoPagoAuthorizedPayment>(`/authorized_payments/${encodeURIComponent(id)}`);
}

export function getMercadoPagoPayment(id: string) {
  return mercadoPagoRequest<MercadoPagoPayment>(`/v1/payments/${encodeURIComponent(id)}`);
}

export async function updateMercadoPagoSubscription(
  id: string,
  body: Record<string, unknown>,
): Promise<MercadoPagoPreapproval> {
  return mercadoPagoRequest<MercadoPagoPreapproval>(`/preapproval/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export function verifyMercadoPagoWebhookSignature(input: {
  xSignature: string | null;
  xRequestId: string | null;
  dataId: string | null;
}): boolean {
  if (!input.xSignature || !input.xRequestId || !input.dataId) return false;

  const parts = Object.fromEntries(
    input.xSignature.split(",").map((part) => {
      const [key, ...rest] = part.trim().split("=");
      return [key, rest.join("=")];
    }),
  );

  const timestamp = parts.ts;
  const signature = parts.v1;
  if (!timestamp || !signature) return false;

  const manifest = `id:${input.dataId};request-id:${input.xRequestId};ts:${timestamp};`;
  const calculated = createHmac("sha256", getWebhookSecret())
    .update(manifest)
    .digest("hex");

  const receivedBuffer = Buffer.from(signature, "hex");
  const calculatedBuffer = Buffer.from(calculated, "hex");
  if (receivedBuffer.length !== calculatedBuffer.length) return false;

  return timingSafeEqual(receivedBuffer, calculatedBuffer);
}


export async function createMercadoPagoAdminVerificationSubscription(input: {
  payerEmail: string;
  backUrl: string;
  externalReference: string;
}): Promise<MercadoPagoPreapproval> {
  return mercadoPagoRequest<MercadoPagoPreapproval>("/preapproval", {
    method: "POST",
    body: JSON.stringify({
      reason: "Descubre - Verificación técnica",
      external_reference: input.externalReference,
      payer_email: input.payerEmail,
      auto_recurring: {
        frequency: 1,
        frequency_type: "months",
        transaction_amount: 100,
        currency_id: "ARS",
      },
      back_url: input.backUrl,
      status: "pending",
    }),
  });
}
