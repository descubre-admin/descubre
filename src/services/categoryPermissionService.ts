import type { EstablishmentCategory } from "@/lib/pricing";
import {
  findCategoryPermissionsForUsers,
  findUserCategoryPermissions,
  updateUserCategoryPermissions,
} from "@/repositories/categoryPermissionRepository";

export async function getUserCategoryPermissions(userId: string) {
  return findUserCategoryPermissions(userId);
}

export async function getCategoryPermissionsForUsers(userIds: string[]) {
  return findCategoryPermissionsForUsers(userIds);
}

export async function setUserCategoryPermissions(input: {
  userId: string;
  permissions: { category: EstablishmentCategory; maxEstablishments: number }[];
}) {
  return updateUserCategoryPermissions(input);
}
