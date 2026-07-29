import { cn } from "@/lib/utils";

type LoadingCardProps = {
  className?: string;
};

export function LoadingCard({ className }: LoadingCardProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-3xl border bg-white shadow-sm",
        className,
      )}
      aria-hidden
    >
      <div className="aspect-[16/9] animate-pulse bg-muted" />
      <div className="space-y-4 p-5 sm:p-6">
        <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
        <div className="h-4 w-1/3 animate-pulse rounded bg-muted" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
        <div className="h-10 animate-pulse rounded-xl bg-muted" />
      </div>
    </div>
  );
}
