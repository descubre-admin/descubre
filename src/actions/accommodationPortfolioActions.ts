"use server";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  saveAccommodationPortfolio,
  savePortfolioItemSettings,
} from "@/services/accommodationPortfolioService";

export async function saveAccommodationPortfolioAction(fd:FormData):Promise<never>{
  const s=await createClient();
  const {data:{user}}=await s.auth.getUser();
  if(!user)redirect("/login");
  try{
    await saveAccommodationPortfolio(user.id,{
      slug:String(fd.get("slug")??""),
      title:String(fd.get("title")??""),
      description:String(fd.get("description")??""),
      whatsapp:String(fd.get("whatsapp")??""),
      isPublic:fd.get("isPublic")==="on"
    });
  } catch(e) {
    redirect(`/dashboard/portfolio?error=${encodeURIComponent(e instanceof Error&&e.message==="PORTFOLIO_SLUG_TAKEN"?"Ese enlace ya está en uso.":"No pudimos guardar el portafolio.")}`);
  }
  updateTag("public-portfolios");
  revalidatePath("/dashboard/portfolio");
  redirect("/dashboard/portfolio?message=Portafolio guardado.");
}

export async function savePortfolioItemSettingsAction(fd:FormData):Promise<never>{
  const s=await createClient();
  const {data:{user}}=await s.auth.getUser();
  if(!user)redirect("/login");

  const ids=fd.getAll("establishmentId").map(String);
  const items=ids.map((id,index)=>({
    establishmentId:id,
    displayOrder:index,
    isFeatured:false,
    isVisible:fd.get(`visible:${id}`)==="on",
  }));

  try{
    await savePortfolioItemSettings(user.id,items);
  } catch(error) {
    console.error("Could not save portfolio item settings:",error);
    redirect("/dashboard/portfolio?error=No pudimos guardar el orden de las propiedades.");
  }

  updateTag("public-portfolios");
  revalidatePath("/dashboard/portfolio");
  redirect("/dashboard/portfolio?message=Orden y visibilidad actualizados.");
}
