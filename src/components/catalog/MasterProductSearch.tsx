"use client";

import { Search } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

type MasterProductSearchProps = {
  initialQuery: string;
};

export default function MasterProductSearch({ initialQuery }: MasterProductSearchProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [value, setValue] = useState(initialQuery);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const trimmed = value.trim();
    const current = searchParams.get("q") ?? "";
    if (trimmed === current) return;

    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (trimmed.length >= 2) params.set("q", trimmed);
      else params.delete("q");
      params.delete("message");
      params.delete("error");

      const query = params.toString();
      startTransition(() => {
        router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
      });
    }, 350);

    return () => window.clearTimeout(timer);
  }, [pathname, router, searchParams, value]);

  return (
    <div className="w-full max-w-xl">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <input
          type="search"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="Ej.: Coca Cola 2.25"
          autoComplete="off"
          className="h-12 w-full rounded-xl border border-border bg-white pl-10 pr-24 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-primary/15"
          aria-label="Buscar producto compartido"
        />
        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-foreground">
          {isPending ? "Buscando…" : value.trim().length === 1 ? "2 letras mín." : ""}
        </span>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Los resultados aparecen automáticamente mientras escribís.</p>
    </div>
  );
}
