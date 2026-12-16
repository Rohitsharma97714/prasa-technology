
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: string;
  align?: "left" | "center";
  theme?: "light" | "dark";
  as?: "h1" | "h2" | "h3";
  showAccent?: boolean;
  className?: string;
  id?: string;
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  theme = "light",
  as: Heading = "h2",
  showAccent = true,
  className,
  id,
}: SectionHeadingProps) {
  const isDark = theme === "dark";

  return (
    <div
      className={cn(
        "mb-10 max-w-3xl md:mb-12",
        align === "center"
          ? "mx-auto text-center"
          : "text-left",
        className
      )}
    >
      {eyebrow && (
        <p
          className={cn(
            "mb-3 text-sm font-semibold uppercase tracking-widest",
            isDark ? "text-white" : "text-primary"
          )}
        >
          {eyebrow}
        </p>
      )}

      <Heading
        id={id}
        className={cn(
          "font-heading text-[28px] font-bold leading-tight md:text-4xl",
          isDark ? "text-white" : "text-navy"
        )}
      >
        {title}
      </Heading>

      {showAccent && (
        <div
          aria-hidden="true"
          className={cn(
            "mt-4 h-1 w-12 rounded-full bg-accent",
            align === "center" && "mx-auto"
          )}
        />
      )}

      {description && (
        <p
          className={cn(
            "mt-5 text-base leading-relaxed md:text-lg",
            isDark ? "text-white/85" : "text-muted"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
