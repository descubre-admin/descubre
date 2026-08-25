import { createClient } from "@/lib/supabase/server";
import type { EstablishmentCategory } from "@/lib/pricing";
import type { AccountCategoryPermission } from "@/types/categoryPermission";

type PermissionRow = {
  category_slug: EstablishmentCategory;
  max_establishments: number;
};

export async function findUserCategoryPermissions(
  userId: string,
): Promise<AccountCategoryPermission[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("account_category_permissions")
    .select("category_slug, max_establishments")
    .eq("user_id", userId)
    .order("category_slug");

  if (error) {
    throw new Error(`Could not load category permissions: ${error.message}`);
  }

  return ((data ?? []) as PermissionRow[]).map((row) => ({
    category: row.category_slug,
    maxEstablishments: row.max_establishments,
  }));
}

export async function findCategoryPermissionsForUsers(
  userIds: string[],
): Promise<Map<string, AccountCategoryPermission[]>> {
  const result = new Map<string, AccountCategoryPermission[]>();
  userIds.forEach((id) => result.set(id, []));
  if (userIds.length === 0) return result;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("account_category_permissions")
    .select("user_id, category_slug, max_establishments")
    .in("user_id", userIds)
    .order("category_slug");

  if (error) {
    throw new Error(`Could not load account category permissions: ${error.message}`);
  }

  for (const row of (data ?? []) as (PermissionRow & { user_id: string })[]) {
    const current = result.get(row.user_id) ?? [];
    current.push({
      category: row.category_slug,
      maxEstablishments: row.max_establishments,
    });
    result.set(row.user_id, current);
  }

  return result;
}

export async function updateUserCategoryPermissions({
  userId,
  permissions,
}: {
  userId: string;
  permissions: { category: EstablishmentCategory; maxEstablishments: number }[];
}): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("admin_set_account_category_limits", {
    target_user_id: userId,
    target_permissions: permissions.map((permission) => ({
      category: permission.category,
      max_establishments: permission.maxEstablishments,
    })),
  });

  if (error) {
    throw new Error(`Could not update category permissions: ${error.message}`);
  }
}
