import { Button } from "@/components/ui/button";
import {CategorySection} from '@/components/category/CategorySection'
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function HomePage() {
  return (
    <div className="bg-slate-50">
      <section className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl items-center px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-sky-700">
            Reta, Buenos Aires
          </p>

          <h1 className="text-4xl font-bold tracking-tight text-slate-950 sm:text-6xl">
            Todo lo que necesitás, en un solo lugar
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600">
            Encontrá alojamientos, restaurantes, comercios y promociones para
            disfrutar Reta.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
                href="/accommodations"
                className={cn(buttonVariants({ size: "lg" }))}
              >
                Explorar Reta
            </Link>

            <Button variant="outline" size="lg">
              Publicar mi negocio
            </Button>
          </div>
        </div>
      </section>
      <CategorySection/>
    </div>
  );
}