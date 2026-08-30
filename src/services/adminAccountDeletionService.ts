import { createAdminClient } from "@/lib/supabase/admin";
import {
  getMercadoPagoPreapproval,
  updateMercadoPagoSubscription,
} from "@/lib/mercadoPago";

type SubscriptionRow = {
  id: string;
  provider: "manual" | "mercado_pago" | "bank_transfer";
  provider_subscription_id: string | null;
};

const STORAGE_BUCKETS = {
  profile: "profile-images",
  establishment: "establishment-images",
  promotion: "promotion-images",
  businessCatalog: "business-catalog-images",
} as const;

function chunks<T>(items: T[], size = 100): T[][] {
  const result: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    result.push(items.slice(index, index + size));
  }
  return result;
}

async function removeStoragePaths(
  bucket: string,
  paths: Array<string | null | undefined>,
) {
  const uniquePaths = Array.from(
    new Set(paths.filter((path): path is string => Boolean(path?.trim()))),
  );

  if (uniquePaths.length === 0) return;

  const admin = createAdminClient();
  for (const batch of chunks(uniquePaths)) {
    const { error } = await admin.storage.from(bucket).remove(batch);
    if (error) {
      throw new Error(`STORAGE_DELETE_FAILED:${bucket}:${error.message}`);
    }
  }
}

export async function deleteAccountCompletely(input: {
  targetUserId: string;
  actingAdminId: string;
}): Promise<void> {
  if (input.targetUserId === input.actingAdminId) {
    throw new Error("CANNOT_DELETE_OWN_ADMIN_ACCOUNT");
  }

  const admin = createAdminClient();

  const { data: targetProfile, error: profileError } = await admin
    .from("profiles")
    .select("id, role, avatar_path")
    .eq("id", input.targetUserId)
    .maybeSingle<{ id: string; role: "owner" | "admin"; avatar_path: string | null }>();

  if (profileError) throw new Error(`PROFILE_LOOKUP_FAILED:${profileError.message}`);
  if (!targetProfile) throw new Error("ACCOUNT_NOT_FOUND");
  if (targetProfile.role === "admin") throw new Error("ADMIN_ACCOUNT_DELETE_BLOCKED");

  const { data: subscriptions, error: subscriptionsError } = await admin
    .from("subscriptions")
    .select("id, provider, provider_subscription_id")
    .eq("user_id", input.targetUserId)
    .returns<SubscriptionRow[]>();

  if (subscriptionsError) {
    throw new Error(`SUBSCRIPTIONS_LOOKUP_FAILED:${subscriptionsError.message}`);
  }

  // External recurring charges must be stopped before any local data disappears.
  for (const subscription of subscriptions ?? []) {
    if (subscription.provider !== "mercado_pago" || !subscription.provider_subscription_id) {
      continue;
    }

    const preapproval = await getMercadoPagoPreapproval(subscription.provider_subscription_id);
    if (preapproval.status !== "cancelled") {
      await updateMercadoPagoSubscription(subscription.provider_subscription_id, {
        status: "cancelled",
      });
    }
  }

  const subscriptionIds = (subscriptions ?? []).map((subscription) => subscription.id);

  const { data: ownedMemberships, error: ownedMembershipsError } = await admin
    .from("establishment_members")
    .select("establishment_id")
    .eq("user_id", input.targetUserId)
    .eq("role", "owner")
    .returns<Array<{ establishment_id: string }>>();

  if (ownedMembershipsError) {
    throw new Error(`ESTABLISHMENTS_LOOKUP_FAILED:${ownedMembershipsError.message}`);
  }

  const establishmentIds = Array.from(
    new Set((ownedMemberships ?? []).map((item) => item.establishment_id)),
  );

  const establishmentImagePaths: string[] = [];
  const promotionImagePaths: string[] = [];
  const unitImagePaths: string[] = [];
  const businessCatalogPaths: string[] = [];

  if (establishmentIds.length > 0) {
    const [establishmentImagesResult, unitsResult, promotionsResult, catalogResult] =
      await Promise.all([
        admin
          .from("establishment_images")
          .select("storage_path")
          .in("establishment_id", establishmentIds)
          .returns<Array<{ storage_path: string }>>(),
        admin
          .from("accommodation_units")
          .select("id")
          .in("establishment_id", establishmentIds)
          .returns<Array<{ id: string }>>(),
        admin
          .from("promotions")
          .select("id")
          .in("establishment_id", establishmentIds)
          .returns<Array<{ id: string }>>(),
        admin
          .from("business_catalog_items")
          .select("image_path")
          .in("establishment_id", establishmentIds)
          .returns<Array<{ image_path: string | null }>>(),
      ]);

    if (establishmentImagesResult.error) throw establishmentImagesResult.error;
    if (unitsResult.error) throw unitsResult.error;
    if (promotionsResult.error) throw promotionsResult.error;
    if (catalogResult.error) throw catalogResult.error;

    establishmentImagePaths.push(
      ...(establishmentImagesResult.data ?? []).map((item) => item.storage_path),
    );
    businessCatalogPaths.push(
      ...(catalogResult.data ?? [])
        .map((item) => item.image_path)
        .filter((path): path is string => Boolean(path)),
    );

    const unitIds = (unitsResult.data ?? []).map((item) => item.id);
    if (unitIds.length > 0) {
      const { data, error } = await admin
        .from("accommodation_unit_images")
        .select("storage_path")
        .in("unit_id", unitIds)
        .returns<Array<{ storage_path: string }>>();
      if (error) throw error;
      unitImagePaths.push(...(data ?? []).map((item) => item.storage_path));
    }

    const promotionIds = (promotionsResult.data ?? []).map((item) => item.id);
    if (promotionIds.length > 0) {
      const { data, error } = await admin
        .from("promotion_images")
        .select("storage_path")
        .in("promotion_id", promotionIds)
        .returns<Array<{ storage_path: string }>>();
      if (error) throw error;
      promotionImagePaths.push(...(data ?? []).map((item) => item.storage_path));
    }
  }

  // Delete files before their DB metadata disappears.
  await removeStoragePaths(STORAGE_BUCKETS.profile, [targetProfile.avatar_path]);
  await removeStoragePaths(STORAGE_BUCKETS.establishment, [
    ...establishmentImagePaths,
    ...unitImagePaths,
  ]);
  await removeStoragePaths(STORAGE_BUCKETS.promotion, promotionImagePaths);
  await removeStoragePaths(STORAGE_BUCKETS.businessCatalog, businessCatalogPaths);

  // Operational/payment logs explicitly tied to this account are removed too.
  if (subscriptionIds.length > 0) {
    const { data: paymentRows, error: paymentRowsError } = await admin
      .from("mercado_pago_payments")
      .select("payment_id")
      .in("subscription_id", subscriptionIds)
      .returns<Array<{ payment_id: string }>>();
    if (paymentRowsError) throw paymentRowsError;

    const resourceIds = [
      ...(subscriptions ?? [])
        .map((subscription) => subscription.provider_subscription_id)
        .filter((id): id is string => Boolean(id)),
      ...(paymentRows ?? []).map((payment) => String(payment.payment_id)),
    ];

    if (resourceIds.length > 0) {
      const { error } = await admin
        .from("mercado_pago_webhook_events")
        .delete()
        .in("resource_id", resourceIds);
      if (error) throw error;
    }

    const { error: paymentDeleteError } = await admin
      .from("mercado_pago_payments")
      .delete()
      .in("subscription_id", subscriptionIds);
    if (paymentDeleteError) throw paymentDeleteError;
  }

  // Remove content that can otherwise outlive the account through ownership/author fields.
  const cleanupOperations = [
    admin.from("accommodation_blocked_periods").delete().eq("created_by", input.targetUserId),
    admin.from("accommodation_unit_blocked_periods").delete().eq("created_by", input.targetUserId),
    admin.from("product_updates").delete().eq("author_id", input.targetUserId),
    admin
      .from("bank_transfer_payment_requests")
      .update({ reviewed_by: null })
      .eq("reviewed_by", input.targetUserId),
  ];

  const cleanupResults = await Promise.all(cleanupOperations);
  const cleanupError = cleanupResults.find((result) => result.error)?.error;
  if (cleanupError) throw cleanupError;

  if (establishmentIds.length > 0) {
    const { error } = await admin.from("establishments").delete().in("id", establishmentIds);
    if (error) throw new Error(`ESTABLISHMENT_DELETE_FAILED:${error.message}`);
  }

  // Deleting Auth is the final step. profiles -> subscriptions/plans/permissions/etc cascade from here.
  const { error: authDeleteError } = await admin.auth.admin.deleteUser(input.targetUserId);
  if (authDeleteError) {
    throw new Error(`AUTH_DELETE_FAILED:${authDeleteError.message}`);
  }
}
