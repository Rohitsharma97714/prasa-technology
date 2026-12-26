
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "accent"
  | "ghost"
  | "danger";

export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

const baseStyles =
  "inline-flex items-center justify-center gap-2 rounded-md " +
  "font-heading font-medium whitespace-nowrap " +
  "transition-colors duration-200 " +
  "focus-visible:outline-2 focus-visible:outline-offset-4 " +
  "focus-visible:outline-primary " +
  "disabled:pointer-events-none disabled:opacity-50 " +
  "motion-reduce:transition-none";

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "border border-transparent bg-primary text-white hover:bg-primary-dark",

  secondary:
    "border border-primary bg-transparent text-primary hover:bg-light-blue",

  accent:
    "border border-transparent bg-accent text-navy hover:bg-accent/85",

  ghost:
    "border border-transparent bg-transparent text-primary hover:bg-light-blue",

  danger:
    "border border-transparent bg-error text-white hover:bg-red-800",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "min-h-11 px-4 py-2 text-sm",
  md: "min-h-12 px-6 py-3 text-sm",
  lg: "min-h-14 px-8 py-4 text-base",
};

export function getButtonStyles({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: ButtonStyleOptions = {}) {
  return cn(
    baseStyles,
    variantStyles[variant],
    sizeStyles[size],
    fullWidth && "w-full",
    className
  );
}
