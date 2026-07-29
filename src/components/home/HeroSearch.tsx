"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";

export function HeroSearch() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] =
    useState("");

  function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const normalizedSearchTerm =
      searchTerm.trim();

    if (!normalizedSearchTerm) {
      router.push("/accommodations");
      return;
    }

    const searchParams = new URLSearchParams({
      search: normalizedSearchTerm,
    });

    router.push(
      `/accommodations?${searchParams.toString()}`,
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="flex w-full max-w-3xl flex-col gap-3 rounded-[1.75rem] border border-white/40 bg-white/95 p-3 shadow-2xl shadow-[#0D2B45]/30 backdrop-blur-xl sm:flex-row sm:items-center"
    >
      <label className="flex min-h-16 flex-1 items-center gap-4 rounded-2xl px-4 transition-colors focus-within:bg-secondary/60">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
          <Search
            className="size-5"
            aria-hidden="true"
          />
        </span>

        <span className="sr-only">
          Buscar alojamientos
        </span>

        <input
          type="search"
          value={searchTerm}
          onChange={(event) =>
            setSearchTerm(event.target.value)
          }
          placeholder="¿Qué alojamiento estás buscando?"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-base font-medium text-foreground outline-none placeholder:font-normal placeholder:text-muted-foreground sm:text-lg"
        />
      </label>

      <button
        type="submit"
        className="group inline-flex min-h-16 items-center justify-center gap-2 rounded-2xl bg-primary px-7 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0D2B45] hover:shadow-xl hover:shadow-[#0D2B45]/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:translate-y-0"
      >
        Buscar

        <ArrowRight
          className="size-4 transition-transform duration-200 group-hover:translate-x-1"
          aria-hidden="true"
        />
      </button>
    </form>
  );
}