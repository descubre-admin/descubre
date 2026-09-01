import Link from "next/link";
import { redirect } from "next/navigation";
import { Store, Utensils } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardMenuPage(){
 const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/login");
 const {data}=await supabase.from("establishments").select("id,name,categories!inner(slug),establishment_members!inner(user_id,role)")
  .eq("categories.slug","businesses").eq("establishment_members.user_id",user.id).in("establishment_members.role",["owner","manager"]).order("name");
 const businesses=(data??[]).map(x=>({id:x.id,name:x.name}));
 if(businesses.length===1)redirect(`/dashboard/menu/${businesses[0].id}`);
 return <main className="min-h-screen bg-[#F6F8FA]"><section className="mx-auto max-w-5xl px-4 py-8 sm:px-6"><p className="text-xs font-black uppercase tracking-[.16em] text-primary">Gastronomía</p><h1 className="mt-2 text-3xl font-black">Menú digital</h1><p className="mt-2 text-muted-foreground">Elegí el negocio cuyo menú querés administrar.</p>{businesses.length?<div className="mt-7 grid gap-4 sm:grid-cols-2">{businesses.map(b=><Link key={b.id} href={`/dashboard/menu/${b.id}`} className="flex items-center gap-4 rounded-2xl border border-border bg-white p-5 shadow-sm"><Store className="size-6 text-primary"/><div><p className="font-bold">{b.name}</p><p className="text-sm text-muted-foreground">Administrar menú</p></div></Link>)}</div>:<div className="mt-7 rounded-2xl border border-dashed bg-white p-8 text-center"><Utensils className="mx-auto size-8 text-primary"/><p className="mt-3 font-bold">Primero necesitás un negocio.</p></div>}</section></main>;
}
