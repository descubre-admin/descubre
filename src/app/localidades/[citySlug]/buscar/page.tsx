import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LocalitySearch } from "@/components/search/LocalitySearch";
import { getActiveLocalities } from "@/services/localityService";

export const metadata: Metadata = { title: "Buscar en Descubre", robots: { index: false } };

export default async function LocalitySearchPage({ params, searchParams }: {
  params: Promise<{ citySlug: string }>;
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const [{ citySlug }, { q }, localities] = await Promise.all([params, searchParams, getActiveLocalities()]);
  const locality = localities.find((entry) => entry.slug === citySlug);
  if (!locality) notFound();

  const initialQuery = (Array.isArray(q) ? q[0] ?? "" : q ?? "").trim();
  return <LocalitySearch key={`${citySlug}:${initialQuery}`} citySlug={locality.slug} localityName={locality.name}
    province={locality.province} initialQuery={initialQuery} />;
}
