function GallerySkeleton() {
  return (
    <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
      <div className="aspect-[16/10] animate-pulse rounded-3xl bg-slate-200" />

      <div className="grid gap-4">
        <div className="aspect-[16/10] animate-pulse rounded-3xl bg-slate-200" />
        <div className="aspect-[16/10] animate-pulse rounded-3xl bg-slate-200" />
      </div>
    </div>
  );
}

export default function BusinessLoading() {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 pb-24 pt-8 lg:px-8">
        <div className="mb-6 h-10 w-40 animate-pulse rounded-full bg-slate-200" />

        <GallerySkeleton />

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="space-y-8">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="rounded-3xl border border-slate-200 bg-white p-8"
              >
                <div className="h-6 w-40 animate-pulse rounded bg-slate-200" />

                <div className="mt-6 space-y-3">
                  <div className="h-4 w-full animate-pulse rounded bg-slate-200" />
                  <div className="h-4 w-11/12 animate-pulse rounded bg-slate-200" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>

          <aside>
            <div className="rounded-3xl border border-slate-200 bg-white p-6">
              <div className="h-7 w-40 animate-pulse rounded bg-slate-200" />

              <div className="mt-6 h-12 animate-pulse rounded-2xl bg-slate-200" />

              <div className="mt-3 h-12 animate-pulse rounded-2xl bg-slate-100" />
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}