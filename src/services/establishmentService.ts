import { findEstablishmentsByUserId } from "@/repositories/establishmentRepository";

import type { ManagedEstablishment } from "@/types/managedEstablishment";

export async function getManagedEstablishments(
  userId: string,
): Promise<ManagedEstablishment[]> {
  return findEstablishmentsByUserId(userId);
}