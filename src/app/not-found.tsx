import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-primary">Error 404</p>
      <h1 className="mt-3 text-3xl font-bold text-foreground">No encontramos esta página</h1>
      <p className="mt-4 text-muted-foreground">
        El enlace puede ser incorrecto o el contenido ya no estar disponible.
      </p>
      <Link href="/" className={`${buttonVariants()} mt-8`}>
        Volver al inicio
      </Link>
    </section>
  );
}
