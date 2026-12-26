
import Link from "next/link";
import Image from "next/image";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export interface LogoProps {
  variant?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  href?: string;
  className?: string;
  name?: string;
  imageUrl?: string;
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
  name = siteConfig.name,
  imageUrl,
}: LogoProps) {
  const isDark = variant === "dark";

  return (
    <Link
      href={href}
      aria-label={`${name} - Home`}
      className={cn(
        "inline-flex min-h-11 w-fit flex-col items-center justify-center",
        className
      )}
    >
      {imageUrl ? (
        <Image src={imageUrl} alt={name} width={160} height={56} unoptimized className="max-h-14 w-auto max-w-40 object-contain" />
      ) : name !== siteConfig.name ? (
        <span className={cn("max-w-44 break-words text-center font-heading text-lg font-bold", isDark ? "text-white" : "text-primary")}>{name}</span>
      ) : (
      <>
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
      </>
      )}
    </Link>
  );
}
