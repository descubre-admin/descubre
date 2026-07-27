import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type EmptyStateProps = {
  icon: LucideIcon;
  title: ReactNode;
  description: ReactNode;
  action?: ReactNode;
  className?: string;
};

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-3xl border border-dashed bg-white px-6 py-14 text-center shadow-sm sm:px-10",
        className,
      )}
    >
      <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-sky-50 text-sky-700">
        <Icon className="size-8" />
      </div>

      <h2 className="mt-6 text-2xl font-semibold text-slate-950">{title}</h2>
      <div className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600">
        {description}
      </div>

      {action && <div className="mt-7 flex justify-center">{action}</div>}
    </div>
  );
}
