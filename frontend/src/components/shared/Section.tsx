
import type { ComponentPropsWithRef } from "react";
import { cn } from "@/lib/utils";

export type SectionBackground =
  | "white"
  | "light-blue"
  | "light-gray"
  | "navy"
  | "primary"
  | "transparent";

export type SectionSpacing =
  | "sm"
  | "md"
  | "lg"
  | "none";

export interface SectionProps
  extends ComponentPropsWithRef<"section"> {
  background?: SectionBackground;
  spacing?: SectionSpacing;
}

const backgroundStyles: Record<
  SectionBackground,
  string
> = {
  white: "bg-white",
  "light-blue": "bg-light-blue",
  "light-gray": "bg-light-gray",
  navy: "bg-navy text-white",
  primary: "bg-primary text-white",
  transparent: "bg-transparent",
};

const spacingStyles: Record<SectionSpacing, string> = {
  sm: "py-8 md:py-10 lg:py-12",
  md: "py-12 md:py-16 lg:py-20",
  lg: "py-16 md:py-20 lg:py-24",
  none: "py-0",
};

export function Section({
  children,
  background = "white",
  spacing = "md",
  className,
  ...props
}: SectionProps) {
  return (
    <section
      {...props}
      className={cn(
        backgroundStyles[background],
        spacingStyles[spacing],
        className
      )}
    >
      {children}
    </section>
  );
}
