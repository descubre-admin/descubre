function BusinessCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm"
    >
      <div className="aspect-[4/3] animate-pulse bg-slate-200" />

      <div className="h-[230px] p-5 sm:p-6">
        <div className="h-6 w-3/4 animate-pulse rounded-lg bg-slate-200" />

        <div className="mt-3 flex items-center gap-2">
          <div className="size-4 animate-pulse rounded-full bg-slate-200" />

          <div className="h-4 w-1/3 animate-pulse rounded bg-slate-200" />
        </div>

        <div className="mt-6 space-y-3">
          <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-11/12 animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
        </div>

        <div className="mt-6 border-t border-slate-100 pt-4">
          <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
        </div>
      </div>
    </div>
  );
}

export default function BusinessesLoading() {
  return (
    <main
      className="min-h-screen bg-slate-50"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">
        Cargando negocios…
      </span>

      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
          <div className="h-11 w-36 animate-pulse rounded-full bg-slate-100" />

          <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-end">
            <div>
              <div className="size-14 animate-pulse rounded-2xl bg-slate-200" />

              <div className="mt-6 h-4 w-24 animate-pulse rounded bg-slate-200" />

              <div className="mt-4 h-12 max-w-2xl animate-pulse rounded-xl bg-slate-200 sm:h-14" />

              <div className="mt-3 h-12 max-w-xl animate-pulse rounded-xl bg-slate-100" />
            </div>

            <div className="grid grid-cols-3 gap-3">
              {Array.from({ length: 3 }).map(
                (_, index) => (
                  <div
                    key={index}
                    className="rounded-2xl border border-slate-200 bg-white p-4"
                  >
                    <div className="mx-auto size-5 animate-pulse rounded bg-slate-200" />

                    <div className="mx-auto mt-3 h-7 w-10 animate-pulse rounded bg-slate-200" />

                    <div className="mx-auto mt-2 h-3 w-14 animate-pulse rounded bg-slate-100" />
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="mb-7 border-b border-slate-200 pb-6">
          <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />

          <div className="mt-3 h-9 w-72 max-w-full animate-pulse rounded-lg bg-slate-200" />

          <div className="mt-3 h-4 w-96 max-w-full animate-pulse rounded bg-slate-100" />
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map(
            (_, index) => (
              <BusinessCardSkeleton key={index} />
            ),
          )}
        </div>
      </section>
    </main>
  );
}