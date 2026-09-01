import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";

const allowed = new Set(["catalog_view", "whatsapp_click", "flyer_view", "menu_view"]);

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({})) as {
    establishmentId?: string;
    eventType?: string;
    flyerId?: string | null;
    catalogItemId?: string | null;
  };

  if (!body.establishmentId || !body.eventType || !allowed.has(body.eventType)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("track_public_business_event", {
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
