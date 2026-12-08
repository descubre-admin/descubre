import Link from "next/link";
import type { PublicLocality } from "@/services/localityService";

export function LocalityLinks({ localities }: { localities: PublicLocality[] }) {
  if (!localities.length) return null;
  return <nav aria-label="Localidades" className="flex flex-wrap gap-2">
    {localities.map((locality) => (
      <Link key={locality.id} href={`/localidades/${encodeURIComponent(locality.slug)}`}
        className="rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold hover:border-primary">
        {locality.name}<span className="ml-1.5 text-muted-foreground">· {locality.province}</span>
      </Link>
    ))}
  </nav>;
}
