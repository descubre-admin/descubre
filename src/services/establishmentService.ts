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
  replaceEstablishmentRubrics,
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
import { getUserCategoryPermissions } from "@/services/categoryPermissionService";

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
  const [accountStatus, planId, categorySlug, additionalPermissions] =
    await Promise.all([
      findUserAccountStatus(userId),
      findUserEffectivePlanId(userId),
      findCategorySlugById(input.categoryId),
      getUserCategoryPermissions(userId),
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

  const category = categorySlug as EstablishmentCategory;
  const additionalPermission = additionalPermissions.find(
    (permission) => permission.category === category,
  );
  const planLimitForCategory =
    allowedCategory === category ? getPlanLimit(planId) : 0;
  const effectiveLimit = Math.max(
    planLimitForCategory,
    additionalPermission?.maxEstablishments ?? 0,
  );
  const canCreateWithPlan = canCreateEstablishment({
    planId,
    category,
    currentCount,
  });
  const canCreateWithAdditionalPermission = currentCount < effectiveLimit;

  if (!canCreateWithPlan && !canCreateWithAdditionalPermission) {
    const categoryIsAllowed = effectiveLimit > 0;

    if (!categoryIsAllowed) {
      throw new Error("PLAN_CATEGORY_NOT_ALLOWED");
    }

    if (currentCount >= effectiveLimit) {
      throw new Error("PLAN_LIMIT_REACHED");
    }

    throw new Error("PLAN_CREATION_NOT_ALLOWED");
  }

  const establishmentId = await insertEstablishmentDraft(input);
  await replaceEstablishmentRubrics(establishmentId, input.rubricIds);
  return establishmentId;
}

export async function updateEstablishmentDraft(
  input: UpdateEstablishmentDraftData,
): Promise<void> {
  await saveEstablishmentDraft(input);
  await replaceEstablishmentRubrics(input.establishmentId, input.rubricIds);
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