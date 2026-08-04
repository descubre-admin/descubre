import type { LucideIcon } from "lucide-react";

type SpaceMiniCardProps = {
  icon: LucideIcon;
  title: string;
  className?: string;
};

export function SpaceMiniCard({
  icon: Icon,
  title,
  className = "",
}: SpaceMiniCardProps) {
  return (
    <div
      className={`flex min-h-20 min-w-0 flex-col items-center justify-center rounded-2xl border border-border/70 bg-background px-1 py-3 text-center shadow-sm transition-transform duration-300 sm:min-h-24 sm:px-2 lg:hover:-translate-y-1 ${className}`}
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary sm:h-10 sm:w-10">
        <Icon
          className="h-4 w-4 sm:h-5 sm:w-5"
          aria-hidden="true"
        />
      </div>

      <p className="mt-2 w-full truncate px-1 text-[10px] font-semibold text-foreground sm:mt-3 sm:text-xs">
        {title}
      </p>
    </div>
  );
}