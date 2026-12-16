
import type { ComponentPropsWithRef } from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "default"
  | "primary"
  | "accent"
  | "success"
  | "warning"
  | "error"
  | "outline";

export interface BadgeProps
  extends ComponentPropsWithRef<"span"> {
  variant?: BadgeVariant;
}

const badgeStyles: Record<BadgeVariant, string> = {
  default:
    "border-transparent bg-light-gray text-foreground",

  primary:
    "border-transparent bg-light-blue text-primary",

  accent:
    "border-transparent bg-accent/15 text-navy",

  success:
    "border-transparent bg-success-light text-success",

  warning:
    "border-transparent bg-warning-light text-warning",

  error:
    "border-transparent bg-error-light text-error",

  outline:
    "border-border bg-transparent text-foreground",
};

export function Badge({
  children,
  variant = "default",
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      {...props}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1",
        "text-xs font-medium leading-5",
        badgeStyles[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
