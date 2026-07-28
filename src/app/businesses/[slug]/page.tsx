import { notFound } from "next/navigation";

import { getPublicEstablishmentBySlug } from "@/services/publicEstablishmentService";

type BusinessPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function BusinessPage({
  params,
}: BusinessPageProps) {
  const { slug } = await params;

  const business =
    await getPublicEstablishmentBySlug(slug);

  if (
  !business ||
    business.categorySlug === "accommodations"
    ) {
    notFound();
    }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <h1 className="text-4xl font-bold">
          {business.name}
        </h1>

        <p className="mt-4 text-slate-600">
          Página pública del negocio.
        </p>
      </div>
    </main>
  );
}