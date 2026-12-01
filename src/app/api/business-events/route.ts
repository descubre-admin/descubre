import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

const allowed = new Set(["catalog_view", "whatsapp_click", "flyer_view", "menu_view", "listing_view", "listing_whatsapp_click"]);

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})) as {
    establishmentId?: string;
    eventType?: string;
    flyerId?: string | null;
    catalogItemId?: string | null;
  } | null;

  if (!body || typeof body.establishmentId !== "string" ||
    !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(body.establishmentId) ||
    typeof body.eventType !== "string" || !allowed.has(body.eventType)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const supabase = await createClient();
  const isListingEvent = body.eventType === "listing_view" || body.eventType === "listing_whatsapp_click";
  const { error } = isListingEvent ? await supabase.rpc("track_public_listing_event", {
    target_establishment_id: body.establishmentId,
    target_event_type: body.eventType,
  }) : await supabase.rpc("track_public_business_event", {
    target_establishment_id: body.establishmentId,
    target_event_type: body.eventType,
    target_flyer_id: body.flyerId ?? null,
    target_catalog_item_id: body.catalogItemId ?? null,
  });

  if (error) {
    console.error("Could not track public business event:", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
