import { unstable_cache } from "next/cache";

import { createClient } from "@/lib/supabase/server";
import { createPublicClient } from "@/lib/supabase/public";
import { getPublishedAccommodations } from "@/services/accommodationService";

export async function getAccommodationPortfolio(userId:string) {
  const s=await createClient();
  const {data,error}=await s.from("accommodation_portfolios").select("*").eq("user_id",userId).maybeSingle();
  if(error) throw new Error(error.message);
  return data;
}

export async function saveAccommodationPortfolio(userId:string,input:{slug:string;title:string;description:string;whatsapp:string;isPublic:boolean}) {
  const s=await createClient();
  const slug=input.slug.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-+|-+$/g,"");
  const {error}=await s.from("accommodation_portfolios").upsert({
    user_id:userId,slug,title:input.title.trim(),
    description:input.description.trim()||null,whatsapp:input.whatsapp.trim()||null,
    is_public:input.isPublic,updated_at:new Date().toISOString()
  },{onConflict:"user_id"});
  if(error) throw new Error(error.code==="23505"?"PORTFOLIO_SLUG_TAKEN":error.message);
}

export async function getPortfolioItemSettings(userId:string) {
  const s=await createClient();
  const {data,error}=await s.from("accommodation_portfolio_items")
    .select("establishment_id,display_order,is_featured,is_visible")
    .eq("portfolio_user_id",userId)
    .order("display_order",{ascending:true});
  if(error) throw new Error(error.message);
  return data ?? [];
}

export async function savePortfolioItemSettings(
  userId:string,
  items:Array<{establishmentId:string;displayOrder:number;isFeatured:boolean;isVisible:boolean}>
) {
  const s=await createClient();
  const featured = items.find((item)=>item.isFeatured)?.establishmentId ?? null;

  const rows=items.map((item,index)=>({
    portfolio_user_id:userId,
    establishment_id:item.establishmentId,
    display_order:index,
    is_featured:item.establishmentId===featured,
    is_visible:item.isVisible,
    updated_at:new Date().toISOString(),
  }));

  const {error}=await s.from("accommodation_portfolio_items")
    .upsert(rows,{onConflict:"portfolio_user_id,establishment_id"});
  if(error) throw new Error(error.message);
}

export async function getPortfolioAnalytics(userId:string) {
  const s=await createClient();
  const since=new Date();
  since.setDate(since.getDate()-29);
  const sinceDate=since.toISOString().slice(0,10);

  const {data,error}=await s.from("accommodation_portfolio_events")
    .select("event_type,event_date,establishment_id")
    .eq("portfolio_user_id",userId)
    .gte("event_date",sinceDate);
  if(error) throw new Error(error.message);

  const rows=data ?? [];
  return {
    views: rows.filter((x)=>x.event_type==="view").length,
    propertyClicks: rows.filter((x)=>x.event_type==="property_click").length,
    whatsappClicks: rows.filter((x)=>x.event_type==="whatsapp_click").length,
    shares: rows.filter((x)=>x.event_type==="share").length,
  };
}

export async function trackPortfolioEvent(slug:string,eventType:"view"|"property_click"|"whatsapp_click"|"share",establishmentId?:string|null) {
  const s=await createClient();
  await s.rpc("track_public_portfolio_event",{
    target_slug:slug,
    target_event_type:eventType,
    target_establishment_id:establishmentId??null,
  });
}

type PublicPortfolioShell = {
  user_id: string;
  slug: string;
  title: string;
  description: string | null;
  whatsapp: string | null;
  host: {
    firstName: string;
    lastName: string;
    avatarUrl: string | null;
  } | null;
  orderedEstablishments: Array<{
    establishmentId: string;
    displayOrder: number;
  }>;
};

const getCachedPublicPortfolioShell = unstable_cache(
  async (slug: string): Promise<PublicPortfolioShell | null> => {
    const s = createPublicClient();

    const { data, error } = await s.rpc(
      "get_public_accommodation_portfolio",
      { target_slug: slug },
    );

    if (error) throw new Error(error.message);

    const portfolio = Array.isArray(data) ? data[0] : data;
    if (!portfolio) return null;

    const [
      { data: ids, error: idsError },
      { data: hostData, error: hostError },
    ] = await Promise.all([
      s.rpc("get_public_portfolio_accommodation_ids", {
        target_slug: slug,
      }),
      s.rpc("get_public_accommodation_portfolio_host", {
        target_slug: slug,
      }),
    ]);

    if (idsError) throw new Error(idsError.message);
    if (hostError) throw new Error(hostError.message);

    const hostRow = Array.isArray(hostData) ? hostData[0] : hostData;
    const hostAvatarUrl = hostRow?.avatar_path
      ? s.storage
          .from("profile-images")
          .getPublicUrl(hostRow.avatar_path).data.publicUrl
      : null;

    const ordered = (ids ?? []) as Array<{
      establishment_id: string;
      display_order: number;
    }>;

    return {
      user_id: portfolio.user_id,
      slug: portfolio.slug,
      title: portfolio.title,
      description: portfolio.description,
      whatsapp: portfolio.whatsapp,
      host: hostRow
        ? {
            firstName: hostRow.first_name ?? "",
            lastName: hostRow.last_name ?? "",
            avatarUrl: hostAvatarUrl,
          }
        : null,
      orderedEstablishments: ordered.map((item) => ({
        establishmentId: item.establishment_id,
        displayOrder: Number(item.display_order ?? 100000),
      })),
    };
  },
  ["public-accommodation-portfolio-shell"],
  {
    revalidate: 900,
    tags: ["public-portfolios"],
  },
);

export async function getPublicAccommodationPortfolio(slug:string) {
  const shell = await getCachedPublicPortfolioShell(slug);
  if (!shell) return null;

  // Availability, units, photos and prices are intentionally cached for
  // only 60 seconds by getPublishedAccommodations().
  const all = await getPublishedAccommodations("reta");

  const orderMap = new Map(
    shell.orderedEstablishments.map((item) => [
      item.establishmentId,
      item.displayOrder,
    ]),
  );

  const accommodations = all
    .filter((item) => orderMap.has(item.id))
    .sort(
      (first, second) =>
        (orderMap.get(first.id) ?? 100000) -
        (orderMap.get(second.id) ?? 100000),
    );

  return {
    user_id: shell.user_id,
    slug: shell.slug,
    title: shell.title,
    description: shell.description,
    whatsapp: shell.whatsapp,
    host: shell.host,
    accommodations,
  };
}
