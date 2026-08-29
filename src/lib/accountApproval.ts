export type AccountStatus =
  | "pending"
  | "payment_pending"
  | "active"
  | "suspended";

export function getVerificationWhatsappHref({
  email,
  firstName,
}: {
  email?: string | null;
  firstName?: string | null;
} = {}): string | null {
  const rawNumber =
    process.env.NEXT_PUBLIC_DESCUBRE_WHATSAPP?.trim() ?? "";
  const phoneNumber = rawNumber.replace(/\D/g, "");

  if (!phoneNumber) {
    return null;
  }

  const identity = [
    firstName?.trim() || null,
    email?.trim() ? `(${email.trim()})` : null,
  ]
    .filter(Boolean)
    .join(" ");

  const message = encodeURIComponent(
    `Hola, soy ${identity || "un usuario de Descubre"}. Me registré en Descubre y quiero verificar mi cuenta para poder publicar.`,
  );

  return `https://wa.me/${phoneNumber}?text=${message}`;
}
