export type PublicBusinessEventType = "catalog_view" | "whatsapp_click" | "flyer_view" | "menu_view" | "listing_view" | "listing_whatsapp_click";

export function trackPublicBusinessEvent(input: {
  establishmentId: string;
  eventType: PublicBusinessEventType;
  flyerId?: string | null;
  catalogItemId?: string | null;
}) {
  void fetch("/api/business-events", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input),
    keepalive: true,
  }).catch(() => undefined);
}
