import type { Metadata } from "next";
import { LocalityPicker } from "@/components/home/LocalityPicker";
import { getActiveLocalities } from "@/services/localityService";

export const metadata: Metadata = {
  title: "Elegí un destino | Descubre",
  description: "Elegí una localidad para explorar alojamientos, comercios, servicios y promociones.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const localities = await getActiveLocalities();
  return <main className="grid min-h-[65vh] place-items-center bg-background px-4 py-12 sm:px-6">
    <section className="w-full max-w-xl space-y-5 rounded-3xl border border-border bg-card p-6 sm:p-9">
      <h1 className="text-4xl font-black tracking-tight sm:text-5xl">¿Adónde querés ir?</h1>
      {localities.length ? <LocalityPicker localities={localities} />
        : <p className="text-muted-foreground">Todavía no hay localidades disponibles.</p>}
    </section>
  </main>;
}
