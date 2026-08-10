import {
  countOwnedEstablishmentsByCategory,
  deleteEstablishmentById,
  findCategorySlugById,
  findEstablishmentForEdit,
  findEstablishmentsByUserId,
  findUserAccountStatus,
  findUserEffectivePlanId,
  getEstablishmentDeletionManifest,
  insertEstablishmentDraft,
  saveEstablishmentDraft,
} from "@/repositories/establishmentRepository";
import {
  canCreateEstablishment,
  getAllowedCategory,
  getPlanLimit,
  type EstablishmentCategory,
} from "@/lib/planPermissions";
import type {
  CreateEstablishmentDraftData,
  UpdateEstablishmentDraftData,
} from "@/types/establishmentDraft";
import type { EstablishmentEditData } from "@/types/establishmentEdit";
import type { ManagedEstablishment } from "@/types/managedEstablishment";

type EstablishmentDeletionManifest = {
  establishmentId: string;
  establishmentName: string;
  establishmentImagePaths: string[];
  promotionImagePaths: string[];
};

export async function getManagedEstablishments(
  userId: string,
): Promise<ManagedEstablishment[]> {
  return findEstablishmentsByUserId(
    userId,
  );
}

export async function createEstablishmentDraft(
  userId: string,
  input: CreateEstablishmentDraftData,
): Promise<string> {
  const [accountStatus, planId, categorySlug] =
    await Promise.all([
      findUserAccountStatus(userId),
      findUserEffectivePlanId(userId),
      findCategorySlugById(input.categoryId),
    ]);

  if (accountStatus !== "active") {
    throw new Error("ACCOUNT_NOT_ACTIVE");
  }

  if (!planId) {
    throw new Error(
      "PLAN_REQUIRED",
    );
  }

  if (!categorySlug) {
    throw new Error(
      "INVALID_ESTABLISHMENT_CATEGORY",
    );
  }

  const allowedCategory =
    getAllowedCategory(planId);

  if (!allowedCategory) {
    throw new Error(
      "PLAN_CATEGORY_NOT_AVAILABLE",
    );
  }

  if (
    categorySlug !== "accommodations" &&
    categorySlug !== "businesses" &&
    categorySlug !== "services"
  ) {
    throw new Error(
      "INVALID_ESTABLISHMENT_CATEGORY",
    );
  }

  const currentCount =
    await countOwnedEstablishmentsByCategory(
      userId,
      categorySlug,
    );

  const canCreate =
    canCreateEstablishment({
      planId,
      category:
        categorySlug as EstablishmentCategory,
      currentCount,
    });

  if (!canCreate) {
    if (allowedCategory !== categorySlug) {
      throw new Error(
        "PLAN_CATEGORY_NOT_ALLOWED",
      );
    }

    if (
      currentCount >=
      getPlanLimit(planId)
    ) {
      throw new Error(
        "PLAN_LIMIT_REACHED",
      );
    }

    throw new Error(
      "PLAN_CREATION_NOT_ALLOWED",
    );
  }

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

export async function getDeletionManifest(
  establishmentId: string,
): Promise<EstablishmentDeletionManifest> {
  return getEstablishmentDeletionManifest(
    establishmentId,
  );
}

export async function deleteEstablishment(
  establishmentId: string,
  confirmationName: string,
): Promise<void> {
  await deleteEstablishmentById(
    establishmentId,
    confirmationName,
  );
}