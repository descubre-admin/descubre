import { cn } from "@/lib/utils";

type BrandLogoProps = {
  className?: string;
  markClassName?: string;
  textClassName?: string;
  inverse?: boolean;
  compact?: boolean;
  showLocality?: boolean;
};

export function BrandLogo({
  className,
  markClassName,
  textClassName,
  inverse = false,
  compact = false,
  showLocality = true,
}: BrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center text-[#0D2B45]",
          inverse && "text-white",
          markClassName,
        )}
      >
        <svg
          viewBox="0 0 128 128"
          className="size-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden
        >
          <circle cx="64" cy="64" r="47" stroke="currentColor" strokeWidth="8" />
          <path d="M64 7L68 25H60L64 7Z" fill="currentColor" />
          <path d="M121 64L103 68V60L121 64Z" fill="currentColor" />
          <path d="M64 121L60 103H68L64 121Z" fill="currentColor" />
          <path d="M7 64L25 60V68L7 64Z" fill="currentColor" />
          <path d="M91.5 34.5L72.5 71.5L35.5 93.5L54.5 56.5L91.5 34.5Z" fill="#2CB7B2" />
          <path d="M35.5 93.5L54.5 56.5L72.5 71.5L35.5 93.5Z" fill="currentColor" />
          <circle cx="64" cy="64" r="7" fill={inverse ? "#0D2B45" : "white"} />
        </svg>
      </span>

      {!compact && (
        <span className={cn("flex flex-col leading-none", textClassName)}>
          <span
            className={cn(
              "font-heading text-lg font-bold uppercase tracking-[0.12em] text-[#0D2B45]",
              inverse && "text-white",
            )}
          >
            Descubre
          </span>
          {showLocality && <span className="mt-1 text-[0.65rem] font-bold uppercase tracking-[0.3em] text-[#2CB7B2]">
            Reta
          </span>}
        </span>
      )}
    </span>
  );
}
