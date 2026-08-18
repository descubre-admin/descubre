import type { Metadata } from "next";
import Link from "next/link";


export const metadata: Metadata = {
  title: "Términos y Condiciones",
  description: "Condiciones de uso de Descubre Reta.",
};

export default function TermsPage() {
  return (
    <main className="bg-background px-4 py-12 sm:px-6 lg:px-8">
      <article className="mx-auto max-w-3xl rounded-3xl border border-border bg-white p-6 shadow-sm sm:p-10">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">Información legal</p>
        <h1 className="mt-3 text-3xl font-bold text-foreground sm:text-4xl">Términos y Condiciones</h1>
        <p className="mt-3 text-sm text-muted-foreground">Última actualización: 17 de agosto de 2026.</p>

        <div className="mt-8 space-y-7 text-sm leading-7 text-slate-700 sm:text-base">
          <section>
            <h2 className="text-xl font-bold text-foreground">1. Titular y aceptación</h2>
            <p className="mt-2">Descubre Reta es administrado por Juan Bautista Echaide Burgos, CUIT 20-40979934-6, con domicilio en Calle 51 y 42, Balneario Reta, Provincia de Buenos Aires, Argentina.</p>
            <p className="mt-2">Al crear una cuenta o utilizar las funciones reservadas a usuarios registrados, aceptás estos Términos y declarás haber leído la Política de Privacidad.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground">2. Qué es Descubre</h2>
            <p className="mt-2">Descubre es una plataforma de información y descubrimiento local que permite a alojamientos, negocios y prestadores de servicios crear perfiles y promociones, y a visitantes encontrar información y contactarlos.</p>
            <p className="mt-2">Salvo que se indique expresamente lo contrario, Descubre no es parte de las operaciones, reservas, contrataciones, pagos o acuerdos que se realicen entre visitantes y anunciantes.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground">3. Cuentas</h2>
            <p className="mt-2">La información de registro debe ser verdadera y mantenerse actualizada. Cada usuario es responsable de proteger sus credenciales y de las acciones realizadas desde su cuenta. Descubre puede requerir verificación y puede mantener una cuenta pendiente, suspenderla o restringirla cuando existan motivos razonables de seguridad, incumplimiento o información engañosa.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground">4. Publicaciones y promociones</h2>
            <p className="mt-2">El anunciante es responsable por la exactitud, vigencia, legalidad y derechos sobre textos, precios, promociones, imágenes, ubicaciones, horarios, disponibilidad y datos de contacto que publique.</p>
            <p className="mt-2">Las promociones y condiciones comerciales son ofrecidas por cada anunciante. Descubre puede moderar, ocultar o retirar contenido que resulte engañoso, ilegal, ofensivo, inseguro, infrinja derechos de terceros o perjudique el funcionamiento de la plataforma.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground">5. Planes y condiciones comerciales</h2>
            <p className="mt-2">Los planes, límites, precios, períodos promocionales y modalidades de activación son los informados en Descubre o acordados con el responsable de la plataforma. Las condiciones aplicables a una contratación serán las vigentes y comunicadas al momento de realizarla.</p>
            <p className="mt-2">Cuando exista un período de prueba, su continuidad posterior estará sujeta a las condiciones comerciales informadas al usuario.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground">6. Uso permitido</h2>
            <p className="mt-2">No se permite utilizar Descubre para suplantar identidades, publicar información falsa o ilícita, vulnerar derechos de terceros, intentar acceder sin autorización a cuentas o sistemas, introducir código malicioso, interferir con el servicio o utilizar la plataforma de manera abusiva.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground">7. Disponibilidad y responsabilidad</h2>
            <p className="mt-2">Trabajamos para mantener Descubre disponible y actualizado, pero no garantizamos funcionamiento ininterrumpido ni ausencia absoluta de errores. La información comercial publicada por terceros puede cambiar y debe confirmarse directamente con el anunciante antes de contratar, trasladarse o realizar un pago.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground">8. Propiedad intelectual</h2>
            <p className="mt-2">La marca, diseño, software y contenidos propios de Descubre están protegidos por la normativa aplicable. Los usuarios conservan los derechos que correspondan sobre el contenido que cargan y autorizan a Descubre a mostrarlo, reproducirlo técnicamente y adaptarlo en la medida necesaria para prestar y promocionar el servicio.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground">9. Baja y suspensión</h2>
            <p className="mt-2">El usuario puede solicitar la baja de su cuenta mediante los canales de contacto. Descubre podrá suspender o dar de baja cuentas por incumplimiento de estos Términos, razones de seguridad, fraude, abuso o requerimiento legal, procurando actuar de forma razonable según las circunstancias.</p>
          </section>

          <section>
            <h2 className="text-xl font-bold text-foreground">10. Cambios y contacto</h2>
            <p className="mt-2">Estos Términos pueden actualizarse para reflejar cambios del servicio o de la normativa. La versión vigente estará disponible en esta página. Para consultas, escribí a <a className="font-semibold text-primary hover:underline" href="mailto:echaide.bautista.ofi@gmail.com">echaide.bautista.ofi@gmail.com</a>.</p>
          </section>
        </div>

        <div className="mt-10 border-t border-border pt-6">
          <Link href="/privacidad" className="font-semibold text-primary hover:underline">Leer Política de Privacidad</Link>
        </div>
      </article>
    </main>
  );
}
