import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type PageHeaderProps = {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
  children?: ReactNode;
};

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
  children,
}: PageHeaderProps) {
  return (
    <header
      className={cn(
        "rounded-3xl border bg-white p-6 shadow-sm sm:p-8",
        className,
      )}
    >
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          {eyebrow && (
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
              {eyebrow}
            </p>
          )}

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {title}
          </h1>

          {description && (
            <div className="mt-2 max-w-2xl text-muted-foreground">{description}</div>
          )}
        </div>

        {actions && (
          <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
            {actions}
          </div>
        )}
      </div>

      {children}
    </header>
  );
}
