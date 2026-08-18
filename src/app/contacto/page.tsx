import type { Metadata } from "next";
import Link from "next/link";


export const metadata: Metadata = {
  title: "Contacto",
  description: "Canales de contacto de Descubre Reta.",
};

export default function ContactPage() {
  return (
    <main className="bg-background px-4 py-12 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-3xl rounded-3xl border border-border bg-white p-6 shadow-sm sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Descubre Reta</p>
        <h1 className="mt-3 text-3xl font-bold text-foreground sm:text-4xl">Contacto</h1>
        <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">Para consultas sobre tu cuenta, publicaciones, privacidad o el funcionamiento de Descubre, podés comunicarte por estos canales.</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <a href="mailto:echaide.bautista.ofi@gmail.com" className="rounded-2xl border border-border p-5 transition hover:border-primary/40 hover:bg-primary/5">
            <p className="text-sm font-semibold text-muted-foreground">Correo electrónico</p>
            <p className="mt-2 break-all font-bold text-foreground">echaide.bautista.ofi@gmail.com</p>
          </a>
          <a href="https://wa.me/5493416361954" target="_blank" rel="noreferrer" className="rounded-2xl border border-border p-5 transition hover:border-primary/40 hover:bg-primary/5">
            <p className="text-sm font-semibold text-muted-foreground">WhatsApp</p>
            <p className="mt-2 font-bold text-foreground">+54 9 341 636-1954</p>
          </a>
        </div>

        <div className="mt-8 rounded-2xl bg-secondary/60 p-5 text-sm leading-6 text-slate-700">
          <p className="font-semibold text-foreground">Responsable de Descubre</p>
          <p className="mt-2">Juan Bautista Echaide Burgos · CUIT 20-40979934-6</p>
          <p>Calle 51 y 42, Balneario Reta, Provincia de Buenos Aires, Argentina.</p>
        </div>

        <div className="mt-8 flex flex-wrap gap-4 text-sm font-semibold">
          <Link href="/privacidad" className="text-primary hover:underline">Política de Privacidad</Link>
          <Link href="/terminos" className="text-primary hover:underline">Términos y Condiciones</Link>
        </div>
      </section>
    </main>
  );
}
