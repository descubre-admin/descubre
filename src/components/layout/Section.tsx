import type { ComponentPropsWithoutRef } from "react";

type SectionSpacing =
  | "compact"
  | "default"
  | "large";

type SectionProps =
  ComponentPropsWithoutRef<"section"> & {
    spacing?: SectionSpacing;
  };

const spacingStyles: Record<
  SectionSpacing,
  string
> = {
  compact: "py-8 sm:py-10",
  default: "py-12 sm:py-16",
  large: "py-16 sm:py-24",
};

export function Section({
  spacing = "default",
  className = "",
  ...props
}: SectionProps) {
  return (
    <section
      className={[
        spacingStyles[spacing],
        className,
      ].join(" ")}
      {...props}
    />
  );
}