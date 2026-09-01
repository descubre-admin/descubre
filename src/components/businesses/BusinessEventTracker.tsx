"use client";

import { useEffect } from "react";

import { trackPublicBusinessEvent, type PublicBusinessEventType } from "@/lib/businessAnalyticsClient";

const VIEW_DEDUP_MS = 30 * 60 * 1000;

export function BusinessEventTracker({
  establishmentId,
  eventType,
  flyerId,
}: {
  establishmentId: string;
  eventType: PublicBusinessEventType;
  flyerId?: string | null;
}) {
  useEffect(() => {
    const key = `descubre:event:${eventType}:${establishmentId}:${flyerId ?? "none"}`;
    const now = Date.now();

    try {
      const previous = Number(window.sessionStorage.getItem(key) ?? "0");
      if (Number.isFinite(previous) && now - previous < VIEW_DEDUP_MS) return;
      window.sessionStorage.setItem(key, String(now));
    } catch {
      // If storage is blocked, tracking still works without local deduplication.
    }

    trackPublicBusinessEvent({ establishmentId, eventType, flyerId });
  }, [establishmentId, eventType, flyerId]);

  return null;
}
