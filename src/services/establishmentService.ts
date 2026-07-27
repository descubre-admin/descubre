import {
  findEstablishmentsByUserId,
  insertEstablishmentDraft,
  saveEstablishmentDraft,
} from "@/repositories/establishmentRepository";

import type {
  CreateEstablishmentDraftData,
  UpdateEstablishmentDraftData,
} from "@/types/establishmentDraft";
import type { ManagedEstablishment } from "@/types/managedEstablishment";

export async function getManagedEstablishments(
  userId: string,
): Promise<ManagedEstablishment[]> {
  return findEstablishmentsByUserId(userId);
}

export async function createEstablishmentDraft(
  input: CreateEstablishmentDraftData,
): Promise<string> {
  return insertEstablishmentDraft(input);
}

export async function updateEstablishmentDraft(
  input: UpdateEstablishmentDraftData,
): Promise<void> {
  return saveEstablishmentDraft(input);
}