import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type StatCardProps = {
  label: string;
  value: number | string;
  helper?: string;
  icon: LucideIcon;
  className?: string;
};

export function StatCard({
  label,
  value,
  helper,
  icon: Icon,
  className,
}: StatCardProps) {
  return (
    <div className={cn("rounded-2xl border bg-background/80 p-4", className)}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-bold text-foreground">{value}</p>
        </div>

        <div className="flex size-10 items-center justify-center rounded-xl bg-white text-foreground/80 shadow-sm">
          <Icon className="size-5" />
        </div>
      </div>

      {helper && <p className="mt-2 text-xs text-muted-foreground">{helper}</p>}
    </div>
  );
}
