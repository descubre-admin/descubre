import { LocalitySearch } from "@/components/search/LocalitySearch";

export const dynamic = "force-dynamic";

export default async function SearchPage({ searchParams }: {
  searchParams: Promise<{ q?: string | string[]; search?: string | string[] }>;
}) {
  const { q, search } = await searchParams;
  const value = Array.isArray(q) ? q[0] : q;
  const fallback = Array.isArray(search) ? search[0] : search;
  return <LocalitySearch key={value || fallback || ""} citySlug="reta" localityName="Reta"
    province="Buenos Aires" initialQuery={(value || fallback || "").trim()} />;
}
