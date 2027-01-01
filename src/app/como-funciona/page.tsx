import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowRight, BedDouble, BriefcaseBusiness, MapPin, Store } from "lucide-react";

import { getLocalityNavHref } from "@/components/layout/localityNavigation";
import { INDIVIDUAL_ANNUAL_PRICE } from "@/lib/customPlan";
import { getActiveLocalities } from "@/services/localityService";

const title = "Cómo funciona Descubre";
const description = "Elegí tu destino y conocé las herramientas para publicar tu alojamiento, comercio o servicio en Descubre.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/como-funciona" },
  openGraph: { title, description, url: "/como-funciona" },
};

const primary = "inline-flex min-h-11 w-fit items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90";
const secondary = "inline-flex min-h-11 w-fit items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground transition hover:bg-muted";
const textLink = "font-semibold text-primary underline decoration-primary/35 underline-offset-4 hover:decoration-primary";

type Feature = { label: string; description: string; link?: { href: string; label: string } };

const travelerFeatures: Feature[] = [
  { label: "Elegí una localidad", description: "Encontrá alojamientos, comercios y servicios del destino. Podés cambiar de localidad desde el menú." },
  { label: "Buscá en el mapa o en la lista", description: "Filtrá por fechas, cantidad de huéspedes y presupuesto. Abrí una ficha para ver fotos, ubicación y comodidades.", link: { href: "/accommodations", label: "Explorar alojamientos" } },
  { label: "Consultá por WhatsApp", description: "Elegí el alojamiento que te interesa y hablá con el dueño para confirmar disponibilidad, precio y condiciones de la estadía." },
  { label: "Publicá lo que estás buscando", description: "Elegí tu destino e indicá fechas, cuántas personas viajan y cuánto pueden pagar por noche. Los dueños compatibles pueden enviarte propuestas. Volvé desde Mis solicitudes en el navegador donde hiciste el pedido.", link: { href: "/accommodations/request", label: "Hacer una solicitud" } },
  { label: "Guardá tus favoritos", description: "Guardá alojamientos, comercios o servicios que quieras volver a ver cuando estés organizando el viaje.", link: { href: "/favorites", label: "Ver mis favoritos" } },
  { label: "Mirá las promociones de tu destino", description: "Consultá las promociones publicadas mientras organizás tu estadía.", link: { href: "/reta/promotions", label: "Ver promociones" } },
  { label: "Tené Descubre a mano", description: "Si tu dispositivo ofrece la opción, agregá Descubre a la pantalla de inicio para abrirlo con un toque." },
];

const hostFeatures: Feature[] = [
  { label: "Tu ficha de alojamiento", description: "Mostrá fotos, ubicación, cantidad de huéspedes, comodidades y tarifa. Los viajeros pueden escribirte directo a tu WhatsApp." },
  { label: "Mi portafolio", description: "Elegí qué alojamientos mostrar, personalizá el título y armá un enlace para compartir todas esas propiedades juntas. Desde el portafolio, el viajero puede abrir la ficha de cada una.", link: { href: "#ejemplo-portafolio", label: "Ver cómo se comparte" } },
  { label: "Disponibilidad", description: "Consultá tus fechas bloqueadas y marcá los días en los que un alojamiento no está disponible. El calendario de cada propiedad te permite cargar y administrar los bloqueos." },
  { label: "Solicitudes de viajeros", description: "Revisá pedidos compatibles con tu alojamiento, consultá las fechas y el presupuesto, y prepará una propuesta para contactar al viajero. Podés activar avisos en dispositivos compatibles." },
  { label: "Estadísticas", description: "Consultá cuántas veces se abrió tu ficha y cuántas veces tocaron el enlace a WhatsApp. Si compartís un portafolio, podés ver sus métricas desde el panel." },
  { label: "Promociones", description: "Cuando tengas una propuesta puntual, podés armar una promoción desde el panel y mostrarla junto a tu alojamiento." },
];

const businessFeatures: Feature[] = [
  { label: "Ficha del comercio", description: "Mostrá qué ofrecés, dónde estás y cómo pueden contactarte. Tus clientes pueden encontrarte en el directorio y abrir tu ficha." },
  { label: "Catálogo", description: "Organizá los productos que querés mostrar para que el visitante pueda mirar tus opciones antes de consultarte." },
  { label: "Menú digital", description: "Si tenés un local gastronómico, compartí tu carta con QR y actualizá los precios desde el panel." },
  { label: "Ofertas y promociones", description: "Armá ofertas o folletos y difundí las promociones de tu comercio desde Descubre." },
  { label: "Mi QR", description: "Generá un QR para tu comercio, menú o folleto publicado. Podés descargarlo o imprimirlo para usarlo en mesas, carteles o en el mostrador." },
];

const serviceFeatures: Feature[] = [
  { label: "Perfil de tu servicio", description: "Contá qué hacés, dónde trabajás y cómo pueden contactarte. El visitante puede encontrarte en el directorio de servicios." },
  { label: "Consultas directas", description: "Quien abre tu perfil puede usar los datos de contacto que tengas publicados para consultarte por disponibilidad o detalles." },
];

const audiences = [
  { href: "#viajeros", icon: MapPin, label: "Busco alojamiento" },
  { href: "#alojamientos", icon: BedDouble, label: "Tengo un alojamiento" },
  { href: "#comercios", icon: Store, label: "Tengo un comercio" },
  { href: "#servicios", icon: BriefcaseBusiness, label: "Ofrezco un servicio" },
];

function FeatureList({ features }: { features: Feature[] }) {
  return (
    <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
      {features.map(({ label, description: detail, link }) => (
        <li key={label} className="border-t border-border pt-4">
          <h3 className="font-bold text-foreground">{label}</h3>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{detail}</p>
          {link && <Link href={link.href} className={`mt-2 inline-block text-sm ${textLink}`}>{link.label}</Link>}
        </li>
      ))}
    </ul>
  );
}

function SectionTitle({ id, title: heading, description: detail }: { id: string; title: string; description: string }) {
  return (
    <div className="mb-5 max-w-2xl">
      <h2 id={id} className="text-2xl font-bold tracking-tight sm:text-3xl">{heading}</h2>
      <p className="mt-2 leading-7 text-muted-foreground">{detail}</p>
    </div>
  );
}

const annualPrice = new Intl.NumberFormat("es-AR", {
  style: "currency", currency: "ARS", maximumFractionDigits: 0,
}).format(INDIVIDUAL_ANNUAL_PRICE);

const sectionClass = "scroll-mt-28 rounded-3xl border border-border bg-card p-5 sm:p-8";

function PublishingSection({ id, title, description, features }: {
  id: string;
  title: string;
  description: string;
  features: Feature[];
}) {
  return (
    <section id={id} aria-labelledby={`${id}-titulo`} className={sectionClass}>
      <SectionTitle id={`${id}-titulo`} title={title} description={description} />
      <FeatureList features={features} />
    </section>
  );
}

export default async function HowItWorksPage({ searchParams }: {
  searchParams: Promise<{ localidad?: string | string[] }>;
}) {
  const { localidad } = await searchParams;
  const locality = typeof localidad === "string"
    ? (await getActiveLocalities()).find(({ slug }) => slug === localidad)
    : undefined;
  const destinationHref = locality ? `/localidades/${encodeURIComponent(locality.slug)}` : "/";
  const accommodationHref = locality ? getLocalityNavHref("/accommodations", locality.slug) : "/";
  const features = travelerFeatures.map((feature) => {
    if (!feature.link) return feature;
    const { href, label } = feature.link;
    if (!locality && (href === "/accommodations" || href === "/reta/promotions")) {
      return { ...feature, link: undefined };
    }
    return {
      ...feature,
      link: {
        label,
        href: href === "/accommodations/request" && !locality
          ? "/accommodations/request?localidad="
          : getLocalityNavHref(href, locality?.slug),
      },
    };
  });

  return (
    <main className="bg-background text-foreground">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-7 sm:px-6 sm:py-10 lg:px-8">
        <header className="overflow-hidden rounded-3xl border border-border bg-secondary/60">
          <div className="p-6 sm:p-9">
            <h1 className="max-w-xl text-4xl font-black tracking-tight sm:text-5xl">{title}</h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">Elegí un destino para encontrar dónde quedarte, dónde comer y qué servicios hay. También podés publicar lo que ofrecés para que vecinos y viajeros te encuentren.</p>
            <Link href={destinationHref} className={`mt-5 ${primary}`}>
              {locality ? `Explorar ${locality.name}` : "Elegir una localidad"} <ArrowRight className="size-4" aria-hidden />
            </Link>
            <nav aria-label="Elegí qué querés hacer" className="mt-6 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {audiences.map(({ label, href, icon: Icon }) => (
                <Link key={href} href={href} className="flex min-h-11 items-center gap-2 rounded-xl border border-border bg-background px-3 py-2 text-sm font-semibold transition hover:bg-muted">
                  <Icon className="size-4 shrink-0 text-primary" aria-hidden />
                  <span className="flex-1">{label}</span>
                  <ArrowDown className="size-3.5 text-primary" aria-hidden />
                </Link>
              ))}
            </nav>
          </div>
        </header>

        <section id="viajeros" aria-labelledby="viajeros-titulo" className={sectionClass}>
          <SectionTitle id="viajeros-titulo" title="Si estás organizando un viaje" description="Encontrá opciones en tu destino y coordiná tu estadía con el dueño." />
          <FeatureList features={features} />
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href={accommodationHref} className={primary}>{locality ? "Buscar alojamiento" : "Elegir destino para buscar alojamiento"} <ArrowRight className="size-4" aria-hidden /></Link>
            <Link href="/accommodations/request/mine" className={secondary}>Mis solicitudes</Link>
          </div>
        </section>

        <section id="alojamientos" aria-labelledby="alojamientos-titulo" className={sectionClass}>
          <SectionTitle id="alojamientos-titulo" title="Si tenés un alojamiento" description="Mostrá tu propiedad, organizá las fechas disponibles y encontrá viajeros que están buscando una estadía." />
          <FeatureList features={hostFeatures} />

          <div id="ejemplo-portafolio" className="mt-7 grid scroll-mt-28 gap-4 rounded-2xl bg-secondary/60 p-4 sm:grid-cols-[1fr_1fr] sm:items-center sm:p-6">
            <div>
              <h3 className="text-lg font-bold">Compartí todas tus propiedades con un solo enlace</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Si administrás varias casas o cabañas, elegís cuáles incluir en tu portafolio y compartís el enlace por WhatsApp. También podés generar un QR desde el panel.</p>
            </div>
            <div className="rounded-xl border border-border bg-card p-4">
              <p className="font-bold">Ejemplo de portafolio</p>
              <ul className="mt-3 divide-y divide-border border-t border-border text-sm">
                {["Casa Rosa", "Casa Grande", "La Carreta"].map((name) => (
                  <li key={name} className="flex items-center gap-2 py-2.5"><BedDouble className="size-4 text-primary" aria-hidden />{name}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border px-4 py-4">
            <div>
              <p className="font-bold">{annualPrice} por año para un alojamiento individual</p>
              <p className="mt-1 text-sm text-muted-foreground">Abono por transferencia. Si tenés varias unidades, un complejo o un camping, podés configurar el plan.</p>
            </div>
            <Link href="/pricing" className={primary}>Ver planes <ArrowRight className="size-4" aria-hidden /></Link>
          </div>
        </section>

        <PublishingSection
          id="comercios"
          title="Si tenés un comercio o local gastronómico"
          description="Podés mostrar lo que vendés desde una ficha, un catálogo o un menú digital."
          features={businessFeatures}
        />
        <PublishingSection
          id="servicios"
          title="Si ofrecés un servicio"
          description="Podés mostrar lo que hacés para que vecinos y viajeros puedan encontrarte."
          features={serviceFeatures}
        />

        <section aria-labelledby="preguntas-titulo" className={sectionClass}>
          <h2 id="preguntas-titulo" className="mb-4 text-2xl font-bold tracking-tight">Preguntas frecuentes</h2>
          <div className="divide-y divide-border border-t border-border">
            <details className="py-3">
              <summary className="cursor-pointer font-semibold">¿Con quién coordino la reserva y el pago de la estadía?</summary>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Con el dueño del alojamiento. Confirmá con él las fechas, el precio final y las condiciones antes de pagar.</p>
            </details>
            <details className="py-3">
              <summary className="cursor-pointer font-semibold">¿Puedo publicar más de una propiedad?</summary>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Sí. En <Link href="/pricing" className={textLink}>Ver planes</Link> podés indicar la cantidad de alojamientos y consultar las opciones para complejos y campings.</p>
            </details>
            <details className="py-3">
              <summary className="cursor-pointer font-semibold">¿Dónde veo las novedades o sugiero una mejora?</summary>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">Entrá a <Link href="/dashboard/community" className={textLink}>Ideas y novedades</Link> desde tu cuenta. Ahí podés ver qué se incorporó, proponer una idea y votar las de otros usuarios.</p>
            </details>
          </div>
        </section>
      </div>
    </main>
  );
}
