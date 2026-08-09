import { findLatestSubscriptionByUserId } from "@/repositories/subscriptionRepository";
import type { Subscription } from "@/types/subscription";

export async function getLatestSubscription(
  userId: string,
): Promise<Subscription | null> {
  return findLatestSubscriptionByUserId(
    userId,
  );
}
