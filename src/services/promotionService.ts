import {
  createPromotion,
  deletePromotion,
  findPromotionById,
  findPromotionsByEstablishmentId,
  findPublicPromotions,
  updatePromotion,
  updatePromotionStatus,
} from "@/repositories/promotionRepository";
import {
  deletePromotionImageService,
} from "@/services/promotionImageService";

import type {
  CreatePromotionInput,
  Promotion,
  PromotionStatus,
  PublicPromotionListing,
  UpdatePromotionInput,
} from "@/types/promotion";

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

export async function getPublicPromotions(
  citySlug?: string,
): Promise<PublicPromotionListing[]> {
  return findPublicPromotions(
    citySlug,
  );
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
): Promise<Promotion> {
  return updatePromotionStatus(
    promotionId,
    status,
  );
}

export async function deletePromotionService(
  promotionId: string,
): Promise<void> {
  await deletePromotionImageService(
    promotionId,
  );

  await deletePromotion(
    promotionId,
  );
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