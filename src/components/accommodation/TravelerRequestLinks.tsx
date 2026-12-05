import { ClipboardList } from "lucide-react";
import Link from "next/link";

export function TravelerRequestLinks({
  inverse = false,
  subtle = false,
}: {
  inverse?: boolean;
  subtle?: boolean;
}) {
  const secondary = inverse
    ? "border-white/40 bg-white/10 text-white hover:bg-white/20"
    : subtle
      ? "border-transparent text-foreground hover:bg-primary/10 hover:underline"
      : "border-border bg-card text-foreground hover:bg-muted";

  return (
    <div className="flex flex-wrap gap-2">
      <Link href="/accommodations/request" className="inline-flex min-h-11 items-center rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground">
        Solicitar alojamiento
      </Link>
      <Link href="/accommodations/request/mine" className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors ${secondary}`}>
        <ClipboardList className="size-4" aria-hidden />
        Mis solicitudes
      </Link>
    </div>
  );
}
