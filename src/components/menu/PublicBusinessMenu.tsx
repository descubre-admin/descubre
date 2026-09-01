"use client";
import Image from "next/image";
import { useMemo, useState } from "react";
import { Search, Utensils } from "lucide-react";
import type { BusinessMenuItem } from "@/types/businessMenu";
import { formatCurrency } from "@/utils/formatCurrency";

export function PublicBusinessMenu({ businessName, items }: { businessName: string; items: BusinessMenuItem[] }) {
  const [query,setQuery]=useState("");
  const [category,setCategory]=useState("Todas");
  const categories=useMemo(()=>Array.from(new Set(items.map(i=>i.category))),[items]);
  const visible=useMemo(()=>{
    const q=query.trim().toLocaleLowerCase("es");
    return items.filter(item=>(category==="Todas"||item.category===category)&&(!q||`${item.name} ${item.description??""}`.toLocaleLowerCase("es").includes(q)));
  },[items,query,category]);
  if(!items.length)return null;
  return <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
    <div className="text-center"><p className="text-xs font-black uppercase tracking-[.18em] text-primary">Menú digital</p><h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{businessName}</h1></div>
    <div className="sticky top-0 z-20 mt-6 bg-background/95 py-3 backdrop-blur">
      <div className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar en el menú..." className="w-full rounded-xl border border-border bg-white py-3 pl-10 pr-4 outline-none focus:border-primary"/></div>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1"><button onClick={()=>setCategory("Todas")} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${category==="Todas"?"bg-primary text-white":"border border-border bg-white"}`}>Todas</button>{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${category===c?"bg-primary text-white":"border border-border bg-white"}`}>{c}</button>)}</div>
    </div>
    <div className="mt-5 space-y-8">{categories.filter(c=>category==="Todas"||c===category).map(c=>{
      const categoryItems=visible.filter(i=>i.category===c);if(!categoryItems.length)return null;
      return <section key={c}><h2 className="mb-3 text-xl font-black">{c}</h2><div className="grid gap-3 sm:grid-cols-2">{categoryItems.map(item=>{
        const withImage=Boolean(item.imageUrl);
        return <article key={item.id} className={`rounded-2xl border border-border bg-white ${withImage?"overflow-hidden":"p-4"} ${!item.isAvailable?"opacity-60":""}`}>
          {withImage?<div className="grid grid-cols-[112px_1fr] sm:grid-cols-[140px_1fr]"><div className="relative min-h-[130px] bg-muted"><Image src={item.imageUrl!} alt={item.name} fill unoptimized className="object-cover"/></div><MenuText item={item}/></div>:<MenuText item={item}/>}
        </article>;
      })}</div></section>
    })}</div>
    {!visible.length?<div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">No encontramos opciones con esa búsqueda.</div>:null}
  </section>;
}
function MenuText({item}:{item:BusinessMenuItem}){
 return <div className="p-4"><div className="flex items-start justify-between gap-3"><h3 className="font-black leading-5">{item.name}</h3>{item.price!==null?<span className="shrink-0 font-black text-primary">{formatCurrency(item.price,"ARS")}</span>:null}</div>{item.description?<p className="mt-2 text-sm leading-5 text-muted-foreground">{item.description}</p>:null}{!item.isAvailable?<p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600"><Utensils className="size-3"/>Agotado</p>:null}</div>;
}
