export default function Loading() {
  return (
    <div className="mx-auto flex min-h-[50vh] max-w-7xl items-center justify-center px-4 py-16">
      <div className="flex items-center gap-3 text-sm font-medium text-muted-foreground" role="status" aria-live="polite">
        <span className="size-5 animate-spin rounded-full border-2 border-border border-t-primary" />
        Cargando contenido…
      </div>
    </div>
  );
}
