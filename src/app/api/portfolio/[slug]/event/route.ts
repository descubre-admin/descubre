import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const allowed = new Set(["view","property_click","whatsapp_click","share"]);

export async function POST(
  request:Request,
  {params}:{params:Promise<{slug:string}>},
) {
  const {slug}=await params;
  const body=await request.json().catch(()=>({})) as {type?:string;establishmentId?:string|null};
  if(!body.type || !allowed.has(body.type)) {
    return NextResponse.json({ok:false},{status:400});
  }

  const supabase=await createClient();
  const {error}=await supabase.rpc("track_public_portfolio_event",{
    target_slug:slug,
    target_event_type:body.type,
    target_establishment_id:body.establishmentId??null,
  });

  if(error) {
    console.error("Could not track portfolio event:",error);
    return NextResponse.json({ok:false},{status:500});
  }

  return NextResponse.json({ok:true});
}
