
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface LogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  href?: string;
  className?: string;
}

const logoSizes = {
  sm: {
    title: "text-2xl",
    subtitle: "text-[8px]",
  },
  md: {
    title: "text-3xl",
    subtitle: "text-[10px]",
  },
  lg: {
    title: "text-4xl",
    subtitle: "text-xs",
  },
};

export function Logo({
  variant = "light",
  size = "md",
  href = "/",
  className,
}: LogoProps) {
  const isDark = variant === "dark";

  return (
    <Link
      href={href}
      aria-label="PRASA Technology - Home"
      className={cn(
        "inline-flex min-h-11 w-fit flex-col items-center justify-center",
        className
      )}
    >
      <span
        className={cn(
          "font-heading font-bold leading-none tracking-tight",
          logoSizes[size].title,
          isDark ? "text-white" : "text-primary"
        )}
      >
        PRASA<span className="text-accent">.</span>
      </span>

      <span
        className={cn(
          "mt-1 font-heading font-medium tracking-[0.3em]",
          logoSizes[size].subtitle,
          isDark ? "text-white/90" : "text-navy"
        )}
      >
        TECHNOLOGY
      </span>
    </Link>
  );
}
