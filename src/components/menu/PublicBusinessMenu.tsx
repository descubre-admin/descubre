"use client";
import Image from "next/image";
import { useMemo, useState } from "react";
import { Search, Utensils } from "lucide-react";
import { orderMenuCategories, type BusinessMenuDesign } from "@/lib/businessMenuDesign";
import type { BusinessMenuItem } from "@/types/businessMenu";
import { formatCurrency } from "@/utils/formatCurrency";

export function PublicBusinessMenu({ businessName, items, design }: { businessName: string; items: BusinessMenuItem[]; design?: BusinessMenuDesign }) {
  const [query,setQuery]=useState("");
  const [selectedCategory,setCategory]=useState("Todas");
  const visibleItems = useMemo(() => items.filter((item) => !design?.hiddenCategories?.includes(item.category)), [items, design?.hiddenCategories]);
  const categories=useMemo(()=>orderMenuCategories(design?.categories ?? [], Array.from(new Set(visibleItems.map(i=>i.category)))),[visibleItems,design?.categories]);
  const category = design?.hideCategoryTitles || !categories.includes(selectedCategory) ? "Todas" : selectedCategory;
  const visible=useMemo(()=>{
    const q=query.trim().toLocaleLowerCase("es");
    return visibleItems.filter(item=>(category==="Todas"||item.category===category)&&(!q||`${item.name} ${item.description??""}`.toLocaleLowerCase("es").includes(q)));
  },[visibleItems,query,category]);
  if(!items.length)return design ? <p className="px-4 py-6 text-center">Todavía no hay platos cargados.</p> : null;
  const surface = design ? { color: design.foreground, backgroundColor: design.background } : undefined;
  return <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
    {!design && <div className="text-center"><p className="text-xs font-black uppercase tracking-[.18em] text-primary">Menú digital</p><h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{businessName}</h1></div>}
    <div className="sticky top-[var(--menu-bar-height,0px)] z-20 mt-6 bg-background/95 py-3 backdrop-blur" style={surface}>
      <div className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/><input aria-label="Buscar en el menú" style={surface} value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar en el menú..." className={"w-full rounded-xl border border-border py-3 pl-10 pr-4 outline-none focus:border-primary"+(design ? "" : " bg-card")}/></div>
      {!design?.hideCategoryTitles && <div className="mt-3 flex gap-2 overflow-x-auto pb-1"><button style={design ? { ...surface, border: category === "Todas" ? `2px solid ${design.accent}` : undefined } : undefined} onClick={()=>setCategory("Todas")} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${category==="Todas"?"bg-primary text-primary-foreground":`border border-border ${design ? "" : "bg-card"}`}`}>Todas</button>{categories.map(c=><button key={c} style={design ? { ...surface, border: category === c ? `2px solid ${design.accent}` : undefined } : undefined} onClick={()=>setCategory(c)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${category===c?"bg-primary text-primary-foreground":`border border-border ${design ? "" : "bg-card"}`}`}>{c}</button>)}</div>}
    </div>
    <div className={design?.editorial ? "mt-5 gap-8 @2xl:columns-2" : "mt-5 space-y-8"}>{categories.filter(c=>category==="Todas"||c===category).map(c=>{
      const categoryItems=visible.filter(i=>i.category===c);if(!categoryItems.length)return null;
      return <section key={c} className={design?.editorial ? "mb-7 break-inside-avoid" : undefined}>{!design?.hideCategoryTitles && <h2 className={design?.editorial ? "mb-2 text-[1.55em] font-black uppercase" : "mb-3 text-xl font-black"} style={design?.editorial ? {color: design.accent, fontFamily: "Impact, Arial Black, sans-serif"} : undefined}>{c}</h2>}<div className={design?.editorial ? "grid gap-1" : design ? design.layout === "list" ? "grid gap-2" : "grid gap-3 @sm:grid-cols-2" : "grid gap-3 sm:grid-cols-2"}>{categoryItems.map(item=>{
        const imageUrl = design?.photoStyle === "none" ? null : item.imageUrl;
        const wide = design?.photoStyle === "wide";
        const appearance = design?.appearance ?? (design?.editorial ? "lines" : "cards");
        const frame = appearance === "cards" ? "rounded-2xl border border-current/15 overflow-hidden" + (design ? "" : " bg-card")
          : appearance === "lines" ? "border-b border-current/20" : "";
        return <article style={appearance === "cards" ? surface : undefined} key={item.id} className={`${frame} ${!item.isAvailable ? "opacity-60" : ""}`}>
          {imageUrl ? (
            <div className={wide ? "" : "grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)]"}>
              <div className={wide ? "relative aspect-[16/9] bg-muted" : "relative min-h-[96px] bg-muted"}>
                <Image src={imageUrl} alt={item.name} fill unoptimized className="object-cover" />
              </div>
              <MenuText item={item} design={design} />
            </div>
          ) : <MenuText item={item} design={design} />}
        </article>;
      })}</div></section>
    })}</div>
    {!visible.length?<div style={surface} className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">No encontramos opciones con esa búsqueda.</div>:null}
  </section>;
}
function MenuText({item,design}:{item:BusinessMenuItem;design?:BusinessMenuDesign}){
 return <div className={design?.editorial || (design?.appearance && design.appearance !== "cards") ? "px-2 py-2" : "p-4"}><div className="flex items-baseline justify-between gap-3"><h3 className="font-black leading-5">{item.name}</h3><span style={design ? {color:design.accent} : undefined} className="shrink-0 font-black text-primary">{item.price===null?"Consultar":formatCurrency(item.price,"ARS")}</span></div>{item.description?<p style={design ? {color:design.foreground} : undefined} className="mt-2 text-sm leading-5 text-muted-foreground">{item.description}</p>:null}{!item.isAvailable?<p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600"><Utensils className="size-3"/>Agotado</p>:null}</div>;
}
