import { unstable_cache } from "next/cache";
import {
  createPromotion,
  deletePromotion,
  findManagedPromotionsByUserId,
  findPromotionById,
  findPromotionsByEstablishmentId,
  findPublicPromotions,
  updatePromotion,
  updatePromotionStatus,
} from "@/repositories/promotionRepository";
import {
  getPromotionImage,
  removePromotionImageFile,
} from "@/repositories/promotionImageRepository";

import type {
  CreatePromotionInput,
  ManagedPromotion,
  Promotion,
  PromotionStatus,
  PublicPromotionListing,
  UpdatePromotionInput,
} from "@/types/promotion";

export async function getManagedPromotions(
  userId: string,
): Promise<ManagedPromotion[]> {
  return findManagedPromotionsByUserId(userId);
}

export async function getEstablishmentPromotions(
  establishmentId: string,
): Promise<Promotion[]> {
  return findPromotionsByEstablishmentId(
    establishmentId,
  );
}

export async function getPromotion(
  promotionId: string,
): Promise<Promotion | null> {
  return findPromotionById(
    promotionId,
  );
}

const getCachedPublicPromotions = unstable_cache(
  async (
    citySlug: string | undefined,
    limit: number,
  ): Promise<PublicPromotionListing[]> =>
    findPublicPromotions(citySlug, limit),
  ["public-promotions"],
  {
    revalidate: 120,
    tags: ["public-content"],
  },
);

export async function getPublicPromotions(
  citySlug?: string,
  limit = 100,
): Promise<PublicPromotionListing[]> {
  return getCachedPublicPromotions(citySlug, limit);
}

export async function createPromotionService(
  input: CreatePromotionInput,
): Promise<Promotion> {
  return createPromotion(
    input,
  );
}

export async function updatePromotionService(
  input: UpdatePromotionInput,
): Promise<Promotion> {
  return updatePromotion(
    input,
  );
}

export async function updatePromotionStatusService(
  promotionId: string,
  status: PromotionStatus,
  expectedUpdatedAt?: string,
): Promise<Promotion> {
  return updatePromotionStatus(
    promotionId,
    status,
    expectedUpdatedAt,
  );
}

export async function deletePromotionService(
  promotionId: string,
): Promise<void> {
  let imagePath: string | null = null;

  try {
    const image = await getPromotionImage(
      promotionId,
    );
    imagePath = image?.storage_path ?? null;
  } catch (error) {
    console.error(
      "Could not load promotion image before deleting the promotion:",
      error,
    );
  }

  // La promoción es el dato principal. Su eliminación no debe quedar
  // bloqueada por una falla temporal de Storage. La fila de imagen se
  // elimina por cascada junto con la promoción.
  await deletePromotion(
    promotionId,
  );

  if (imagePath) {
    try {
      await removePromotionImageFile(
        imagePath,
      );
    } catch (error) {
      console.error(
        "Promotion deleted, but its image file could not be removed:",
        error,
      );
    }
  }
}

export async function getPublicEstablishmentPromotions(
  establishmentId: string,
): Promise<Promotion[]> {
  const promotions =
    await findPromotionsByEstablishmentId(
      establishmentId,
    );

  const now = Date.now();

  return promotions
    .filter((promotion) => {
      const startsAt =
        promotion.startsAt
          ? new Date(
              promotion.startsAt,
            ).getTime()
          : null;

      const endsAt =
        promotion.endsAt
          ? new Date(
              promotion.endsAt,
            ).getTime()
          : null;

      const isActive =
        promotion.status ===
        "active";

      const isScheduledAndStarted =
        promotion.status ===
          "scheduled" &&
        startsAt !== null &&
        startsAt <= now;

      if (
        !isActive &&
        !isScheduledAndStarted
      ) {
        return false;
      }

      if (
        startsAt !== null &&
        startsAt > now
      ) {
        return false;
      }

      if (
        endsAt !== null &&
        endsAt <= now
      ) {
        return false;
      }

      return true;
    })
    .sort(
      (
        firstPromotion,
        secondPromotion,
      ) => {
        if (
          firstPromotion.isFeatured !==
          secondPromotion.isFeatured
        ) {
          return firstPromotion
            .isFeatured
            ? -1
            : 1;
        }

        return (
          new Date(
            secondPromotion.createdAt,
          ).getTime() -
          new Date(
            firstPromotion.createdAt,
          ).getTime()
        );
      },
    );
}