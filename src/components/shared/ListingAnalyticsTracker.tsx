"use client";

import { useEffect } from "react";

import { BusinessEventTracker } from "@/components/businesses/BusinessEventTracker";
import { trackPublicBusinessEvent } from "@/lib/businessAnalyticsClient";

export function ListingAnalyticsTracker({ establishmentId }: { establishmentId: string }) {
  useEffect(() => {
    function trackContact(event: MouseEvent) {
      if (event.type === "auxclick" && event.button !== 1) return;
      if (!(event.target instanceof Element)) return;
      if (!event.target.closest("a[data-listing-whatsapp]")) return;
      trackPublicBusinessEvent({ establishmentId, eventType: "listing_whatsapp_click" });
    }

    document.addEventListener("click", trackContact, true);
    document.addEventListener("auxclick", trackContact, true);
    return () => {
      document.removeEventListener("click", trackContact, true);
      document.removeEventListener("auxclick", trackContact, true);
    };
  }, [establishmentId]);

  return <BusinessEventTracker establishmentId={establishmentId} eventType="listing_view" />;
}
