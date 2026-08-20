export default function Loading() {
  return (
    <main
      className="flex min-h-[calc(100dvh-72px-92px)] items-center justify-center bg-background px-4 xl:min-h-[calc(100dvh-72px)]"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex flex-col items-center text-center">
        <div className="descubre-loader" aria-hidden="true">
          <span className="descubre-loader-ring" />
          <span className="descubre-loader-dot" />
        </div>

        <p className="mt-5 text-lg font-black tracking-tight text-foreground">
          Descubre
        </p>

        <p className="mt-1 text-sm text-muted-foreground">
          Preparando lo mejor de Reta…
        </p>
      </div>
    </main>
  );
}
