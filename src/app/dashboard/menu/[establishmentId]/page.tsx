import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import { Utensils } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { findBusinessMenuItems } from "@/repositories/businessMenuRepository";
import { createBusinessMenuItemAction, toggleBusinessMenuAvailabilityAction } from "@/actions/businessMenuActions";
import { MenuImageInput } from "@/components/menu/MenuImageInput";
import { formatCurrency } from "@/utils/formatCurrency";

export default async function MenuAdminPage({params,searchParams}:{params:Promise<{establishmentId:string}>;searchParams:Promise<{message?:string;error?:string}>}){
 const {establishmentId}=await params;const {message,error}=await searchParams;const supabase=await createClient();
 const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const {data:member}=await supabase.from("establishment_members").select("role").eq("establishment_id",establishmentId).eq("user_id",user.id).in("role",["owner","manager"]).maybeSingle();if(!member)notFound();
 const [{data:business},items]=await Promise.all([supabase.from("establishments").select("name").eq("id",establishmentId).single(),findBusinessMenuItems(establishmentId)]);if(!business)notFound();
 const categories=Array.from(new Set(items.map(i=>i.category)));
 return <main className="min-h-screen bg-[#F6F8FA]"><section className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
  <p className="text-xs font-black uppercase tracking-[.16em] text-primary">Menú digital</p><h1 className="mt-2 text-3xl font-black">{business.name}</h1><p className="mt-2 text-muted-foreground">Administrá platos, precios y disponibilidad. Las fotos son opcionales.</p>
  {message?<div className="mt-5 rounded-xl bg-secondary p-4 text-sm font-bold text-primary">{message}</div>:null}{error?<div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-bold text-red-700">{error}</div>:null}
  <details className="mt-7 rounded-2xl border border-border bg-white shadow-sm"><summary className="cursor-pointer list-none p-5 font-black">+ Agregar plato o producto</summary><form action={createBusinessMenuItemAction} className="grid gap-4 border-t border-border p-5 sm:grid-cols-2"><input type="hidden" name="establishmentId" value={establishmentId}/><input type="hidden" name="displayOrder" value={items.length}/>
   <div><label className="text-sm font-semibold">Nombre</label><input name="name" required maxLength={120} className="mt-2 w-full rounded-xl border px-3.5 py-3" placeholder="Milanesa napolitana"/></div>
   <div><label className="text-sm font-semibold">Categoría</label><input name="category" list="menu-categories" required className="mt-2 w-full rounded-xl border px-3.5 py-3" placeholder="Minutas"/><datalist id="menu-categories">{categories.map(c=><option key={c} value={c}/>)}</datalist></div>
   <div className="sm:col-span-2"><label className="text-sm font-semibold">Descripción</label><textarea name="description" rows={2} maxLength={500} className="mt-2 w-full rounded-xl border px-3.5 py-3" placeholder="Jamón, mozzarella, tomate y papas..."/></div>
   <div><label className="text-sm font-semibold">Precio</label><input name="price" type="number" min="0" step=".01" className="mt-2 w-full rounded-xl border px-3.5 py-3"/></div>
   <div><label className="text-sm font-semibold">Foto <span className="font-normal text-muted-foreground">(opcional)</span></label><MenuImageInput/></div>
   <button className="rounded-xl bg-primary px-5 py-3 text-sm font-bold text-white sm:col-span-2">Agregar al menú</button>
  </form></details>
  <div className="mt-8 space-y-7">{categories.map(category=><section key={category}><div className="mb-3 flex items-center gap-2"><Utensils className="size-4 text-primary"/><h2 className="text-lg font-black">{category}</h2></div><div className="grid gap-3 sm:grid-cols-2">{items.filter(i=>i.category===category).map(item=><article key={item.id} className="flex gap-3 rounded-2xl border border-border bg-white p-3 shadow-sm">{item.imageUrl?<div className="relative size-20 shrink-0 overflow-hidden rounded-xl"><Image src={item.imageUrl} alt={item.name} fill unoptimized className="object-cover"/></div>:null}<div className="min-w-0 flex-1"><div className="flex justify-between gap-2"><h3 className="font-bold">{item.name}</h3>{item.price!==null?<span className="font-black text-primary">{formatCurrency(item.price,"ARS")}</span>:null}</div>{item.description?<p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>:null}<form action={toggleBusinessMenuAvailabilityAction} className="mt-3"><input type="hidden" name="establishmentId" value={establishmentId}/><input type="hidden" name="itemId" value={item.id}/><input type="hidden" name="available" value={item.isAvailable?"false":"true"}/><button className={`rounded-full px-3 py-1.5 text-xs font-bold ${item.isAvailable?"bg-emerald-50 text-emerald-700":"bg-slate-100 text-slate-600"}`}>{item.isAvailable?"● Disponible":"Agotado · activar"}</button></form></div></article>)}</div></section>)}</div>
 </section></main>;
}
