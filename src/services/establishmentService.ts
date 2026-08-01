import {
  findEstablishmentForEdit,
  findEstablishmentsByUserId,
  insertEstablishmentDraft,
  saveEstablishmentDraft,
} from "@/repositories/establishmentRepository";
import type {
  CreateEstablishmentDraftData,
  UpdateEstablishmentDraftData,
} from "@/types/establishmentDraft";
import type { EstablishmentEditData } from "@/types/establishmentEdit";
import type { ManagedEstablishment } from "@/types/managedEstablishment";

export async function getManagedEstablishments(
  userId: string,
): Promise<ManagedEstablishment[]> {
  return findEstablishmentsByUserId(
    userId,
  );
}

export async function createEstablishmentDraft(
  input: CreateEstablishmentDraftData,
): Promise<string> {
  return insertEstablishmentDraft(
    input,
  );
}

export async function updateEstablishmentDraft(
  input: UpdateEstablishmentDraftData,
): Promise<void> {
  return saveEstablishmentDraft(
    input,
  );
}

export async function getEstablishmentForEdit(
  establishmentId: string,
): Promise<EstablishmentEditData | null> {
  return findEstablishmentForEdit(
    establishmentId,
  );
}