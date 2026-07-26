import Link from "next/link";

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
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-emerald-700">
            {eyebrow}
          </p>
        )}

        <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          {title}
        </h2>

        {description && (
          <p className="mt-3 leading-7 text-slate-600">
            {description}
          </p>
        )}
      </div>

      {!isCentered &&
        actionLabel &&
        actionHref && (
          <Link
            href={actionHref}
            className="hidden shrink-0 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800 sm:inline"
          >
            {actionLabel} →
          </Link>
        )}
    </div>
  );
}