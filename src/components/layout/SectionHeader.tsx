import Link from "next/link";
import { ArrowRight } from "lucide-react";

type SectionHeaderProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
  align?: "left" | "center";
};

export function SectionHeader({
  eyebrow,
  title,
  description,
  actionLabel,
  actionHref,
  align = "left",
}: SectionHeaderProps) {
  const isCentered = align === "center";

  return (
    <div
      className={[
        "flex gap-6",
        isCentered
          ? "flex-col items-center text-center"
          : "items-end justify-between",
      ].join(" ")}
    >
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary">
            {eyebrow}
          </p>
        )}

        <h2 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          {title}
        </h2>

        {description && (
          <p className="mt-4 max-w-xl leading-7 text-muted-foreground">
            {description}
          </p>
        )}
      </div>

      {!isCentered && actionLabel && actionHref && (
        <Link
          href={actionHref}
          className="hidden shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-primary transition hover:bg-secondary hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:inline-flex"
        >
          {actionLabel}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      )}
    </div>
  );
}
