"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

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

    const searchParams =
      new URLSearchParams({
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
      className="mt-8 flex w-full max-w-2xl flex-col gap-3 rounded-3xl bg-white p-3 shadow-2xl shadow-slate-950/20 sm:flex-row sm:items-center"
    >
      <label className="flex min-h-14 flex-1 items-center gap-3 px-3">
        <Search
          className="size-5 shrink-0 text-slate-400"
          aria-hidden="true"
        />

        <span className="sr-only">
          Buscar en Descubre
        </span>

        <input
          type="search"
          value={searchTerm}
          onChange={(event) =>
            setSearchTerm(event.target.value)
          }
          placeholder="¿Qué querés descubrir?"
          className="min-w-0 flex-1 bg-transparent text-base text-slate-950 outline-none placeholder:text-slate-400"
        />
      </label>

      <button
        type="submit"
        className="inline-flex min-h-14 items-center justify-center rounded-2xl bg-emerald-700 px-7 font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
      >
        Buscar
      </button>
    </form>
  );
}