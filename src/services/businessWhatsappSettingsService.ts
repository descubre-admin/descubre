import { findBusinessWhatsappSettings } from "@/repositories/businessWhatsappSettingsRepository";

export async function getBusinessWhatsappSettings(establishmentId: string) {
  return findBusinessWhatsappSettings(establishmentId);
}
