import type { Metadata } from "next";
import Link from "next/link";


export const metadata: Metadata = {
  title: "Política de Privacidad",
  description: "Cómo Descubre Reta recopila, utiliza y protege los datos personales.",
};

export default function PrivacyPage() {
  return (
    <main className="bg-background px-4 py-12 sm:px-6 lg:px-8">
      <article className="mx-auto max-w-3xl rounded-3xl border border-border bg-white p-6 shadow-sm sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Información legal</p>
        <h1 className="mt-3 text-3xl font-bold text-foreground sm:text-4xl">Política de Privacidad</h1>
        <p className="mt-3 text-sm text-muted-foreground">Última actualización: 17 de agosto de 2026.</p>

        <div className="mt-8 space-y-7 text-sm leading-7 text-slate-700 sm:text-base">
          <section>
            <h2 className="text-xl font-bold text-foreground">1. Responsable</h2>
            <p className="mt-2">Descubre Reta es administrado por Juan Bautista Echaide Burgos, CUIT 20-40979934-6, con domicilio en Calle 51 y 42, Balneario Reta, Provincia de Buenos Aires, Argentina.</p>
            <p className="mt-2">Consultas sobre privacidad: <a className="font-semibold text-primary hover:underline" href="mailto:echaide.bautista.ofi@gmail.com">echaide.bautista.ofi@gmail.com</a>.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground">2. Datos que podemos tratar</h2>
            <p className="mt-2">Podemos tratar datos de registro y cuenta, como nombre, apellido y correo electrónico; información que los usuarios decidan publicar sobre alojamientos, negocios o servicios; imágenes; datos de contacto comercial; y datos técnicos necesarios para seguridad, funcionamiento, medición de uso y diagnóstico de errores.</p>
            <p className="mt-2">No solicitamos deliberadamente datos sensibles para utilizar Descubre.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground">3. Finalidades</h2>
            <p className="mt-2">Utilizamos los datos para crear y administrar cuentas, permitir la publicación y gestión de establecimientos y promociones, facilitar el contacto entre visitantes y anunciantes, brindar soporte, proteger la plataforma, medir su utilización, detectar errores y mejorar Descubre.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground">4. Proveedores tecnológicos</h2>
            <p className="mt-2">Descubre utiliza proveedores tecnológicos necesarios para prestar el servicio. Entre ellos se encuentran Supabase para autenticación, base de datos y almacenamiento; Vercel para alojamiento, despliegue y analítica; y Sentry para monitoreo y diagnóstico de errores.</p>
            <p className="mt-2">Estos proveedores pueden procesar información técnica o personal necesaria para prestar sus servicios y, según su infraestructura, el tratamiento puede involucrar servidores ubicados fuera de Argentina. Cada proveedor aplica sus propios términos y medidas de seguridad.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground">5. Publicaciones y datos visibles</h2>
            <p className="mt-2">La información que un anunciante decida publicar en su ficha —por ejemplo nombre comercial, imágenes, ubicación, teléfono o WhatsApp— podrá ser visible públicamente porque esa es la finalidad de la publicación. El usuario es responsable de contar con autorización para publicar datos, textos e imágenes de terceros.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground">6. Conservación y seguridad</h2>
            <p className="mt-2">Conservamos los datos mientras la cuenta esté activa o mientras sean necesarios para prestar el servicio, cumplir obligaciones legales, resolver controversias o proteger la plataforma. Cuando dejen de ser necesarios, procuraremos eliminarlos o anonimizarlos de manera razonable.</p>
            <p className="mt-2">Aplicamos medidas técnicas y organizativas razonables para reducir riesgos de acceso, alteración, pérdida o tratamiento no autorizado. Ningún sistema conectado a Internet puede garantizar seguridad absoluta.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground">7. Derechos de las personas</h2>
            <p className="mt-2">De acuerdo con la normativa argentina de protección de datos personales, las personas pueden solicitar información, acceso, rectificación, actualización o supresión de sus datos cuando corresponda. Para ejercer estos derechos, escribí a <a className="font-semibold text-primary hover:underline" href="mailto:echaide.bautista.ofi@gmail.com">echaide.bautista.ofi@gmail.com</a>, indicando tu solicitud y la información necesaria para verificar tu identidad.</p>
            <p className="mt-2">La Agencia de Acceso a la Información Pública es el órgano de control de la Ley N.º 25.326 y recibe denuncias y reclamos relacionados con la protección de datos personales.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground">8. Cambios</h2>
            <p className="mt-2">Podemos actualizar esta política cuando cambien Descubre, nuestros proveedores o las obligaciones aplicables. La versión vigente se publicará en esta página indicando su fecha de actualización.</p>
          </section>
        </div>

        <div className="mt-10 border-t border-border pt-6">
          <Link href="/contacto" className="font-semibold text-primary hover:underline">Contactar a Descubre</Link>
        </div>
      </article>
    </main>
  );
}
