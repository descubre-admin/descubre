"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createBusinessMenuItem, setBusinessMenuItemAvailability, setBusinessMenuItemImage, uploadBusinessMenuImage } from "@/repositories/businessMenuRepository";
import { validateEstablishmentImage, getEstablishmentImageExtension } from "@/utils/establishmentImages";

const value=(f:FormData,k:string)=>String(f.get(k)??"").trim();
async function authorized(establishmentId:string){
 const supabase=await createClient(); const {data:{user}}=await supabase.auth.getUser(); if(!user) redirect("/login");
 const {data}=await supabase.from("establishment_members").select("role").eq("establishment_id",establishmentId).eq("user_id",user.id).in("role",["owner","manager"]).maybeSingle();
 if(!data) throw new Error("Sin permisos.");
}
export async function createBusinessMenuItemAction(formData:FormData){
 const establishmentId=value(formData,"establishmentId"); if(!establishmentId) redirect("/dashboard/menu");
 try{
  await authorized(establishmentId);
  const name=value(formData,"name"), category=value(formData,"category")||"Otros", description=value(formData,"description");
  if(name.length<2||name.length>120) throw new Error("Ingresá un nombre válido.");
  const rawPrice=value(formData,"price").replace(",","."); const price=rawPrice?Number(rawPrice):null;
  if(price!==null&&(!Number.isFinite(price)||price<0)) throw new Error("Precio inválido.");
  const id=await createBusinessMenuItem({establishmentId,category,name,description:description||null,price,isAvailable:true,displayOrder:Number(value(formData,"displayOrder")||0)});
  const image=formData.get("image");
  if(image instanceof File&&image.size>0){
   const validation=validateEstablishmentImage(image); if(!validation.valid) throw new Error(validation.message);
   const path=`${establishmentId}/${id}/cover.${getEstablishmentImageExtension(image)}`;
   await uploadBusinessMenuImage(path,image); await setBusinessMenuItemImage(id,path);
  }
  revalidatePath(`/dashboard/menu/${establishmentId}`);
 }catch(error){
  const message=error instanceof Error?error.message:"No pudimos agregar el plato.";
  redirect(`/dashboard/menu/${establishmentId}?error=${encodeURIComponent(message)}`);
 }
 redirect(`/dashboard/menu/${establishmentId}?message=${encodeURIComponent("Plato agregado.")}`);
}
export async function toggleBusinessMenuAvailabilityAction(formData:FormData){
 const establishmentId=value(formData,"establishmentId"), itemId=value(formData,"itemId");
 const available=value(formData,"available")==="true"; if(!establishmentId||!itemId) redirect("/dashboard/menu");
 try{await authorized(establishmentId);await setBusinessMenuItemAvailability(itemId,establishmentId,available);revalidatePath(`/dashboard/menu/${establishmentId}`);}catch{}
 redirect(`/dashboard/menu/${establishmentId}`);
}
