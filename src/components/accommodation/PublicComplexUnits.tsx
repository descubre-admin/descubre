import Image from "next/image";
import { BedDouble, Car, PawPrint, ShowerHead, Users } from "lucide-react";
import type { PublicAccommodationUnit } from "@/repositories/publicEstablishmentRepository";

export function PublicComplexUnits({ units }: { units: PublicAccommodationUnit[] }) {
  if (!units.length) return null;
  return <section className="border-b border-border/70 py-8 sm:py-10">
    <div className="flex items-end justify-between gap-4">
      <div><h2 className="text-2xl font-black tracking-tight text-foreground">Elegí tu unidad</h2><p className="mt-2 text-sm text-muted-foreground">Cada unidad tiene su propio espacio, capacidad y tarifa.</p></div>
      <span className="hidden rounded-full bg-secondary px-3 py-1 text-sm font-bold text-primary sm:inline">{units.length} {units.length === 1 ? "unidad" : "unidades"}</span>
    </div>
    <div className="mt-6 grid gap-5 sm:grid-cols-2">
      {units.map((unit) => { const cover = unit.images.find(i => i.isCover) ?? unit.images[0]; return <article key={unit.id} className="overflow-hidden rounded-3xl border border-border/80 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
        <div className="relative aspect-[4/3] bg-muted">{cover ? <Image src={cover.publicUrl} alt={cover.altText ?? unit.name} fill sizes="(max-width: 640px) 100vw, 50vw" className="object-cover" /> : <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Sin fotos</div>}<span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${unit.isAvailable ? "bg-white/95 text-emerald-700" : "bg-white/95 text-amber-700"}`}>{unit.isAvailable ? "Consultar disponibilidad" : "No disponible"}</span></div>
        <div className="p-5"><div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-wider text-primary">{unitTypeLabel(unit.unitType)}</p><h3 className="mt-1 text-xl font-black text-foreground">{unit.name}</h3></div><div className="shrink-0 text-right">{unit.pricePerNight != null ? <><p className="font-black text-primary">{formatPrice(unit.pricePerNight, unit.currencyCode)}</p><p className="text-xs text-muted-foreground">por noche</p></> : <p className="text-sm font-bold">Consultar precio</p>}</div></div>
        {unit.description ? <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted-foreground">{unit.description}</p> : null}
        <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold text-foreground/80"><Chip icon={<Users className="size-4"/>}>{unit.capacity} huéspedes</Chip><Chip icon={<BedDouble className="size-4"/>}>{unit.bedrooms} dorm.</Chip><Chip icon={<ShowerHead className="size-4"/>}>{unit.bathrooms} baños</Chip>{unit.hasGarage ? <Chip icon={<Car className="size-4"/>}>Cochera</Chip> : null}{unit.allowsPets ? <Chip icon={<PawPrint className="size-4"/>}>Mascotas</Chip> : null}</div>
        <a href="#availability" className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-2xl bg-primary px-4 text-sm font-bold text-white transition hover:bg-primary/90">Consultar esta unidad</a></div>
      </article>})}
    </div>
  </section>
}
function Chip({icon, children}:{icon:React.ReactNode;children:React.ReactNode}) { return <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary/70 px-2.5 py-1.5">{icon}{children}</span> }
function unitTypeLabel(type:string){ return ({cabin:"Cabaña",apartment:"Departamento",house:"Casa",room:"Habitación",other:"Unidad"} as Record<string,string>)[type] ?? "Unidad" }
function formatPrice(value:number,currency:string){ try{return new Intl.NumberFormat("es-AR",{style:"currency",currency,maximumFractionDigits:0}).format(value)}catch{return `${currency} ${value.toLocaleString("es-AR")}`} }
