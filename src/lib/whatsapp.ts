/**
 * Normaliza números para enlaces wa.me.
 *
 * Descubre opera inicialmente en Argentina. Si el usuario cargó un celular
 * argentino sin código de país (10 dígitos), agregamos 54 + 9, que es el
 * formato internacional requerido por WhatsApp para móviles argentinos.
 * Si ya viene con código internacional, lo conservamos.
 */
export function normalizeWhatsappNumber(value: string): string {
  let digits = value.replace(/\D/g, "");

  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  if (digits.startsWith("549")) {
    return digits;
  }

  // +54 seguido del número móvil nacional sin el 9 internacional.
  if (digits.startsWith("54") && digits.length === 12) {
    return `549${digits.slice(2)}`;
  }

  // Número móvil argentino típico cargado como código de área + abonado.
  if (digits.length === 10) {
    return `549${digits}`;
  }

  return digits;
}
