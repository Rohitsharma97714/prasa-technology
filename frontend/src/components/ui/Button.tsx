
import type { ComponentPropsWithRef, ReactNode } from "react";
import { LoaderCircle } from "lucide-react";

import {
  getButtonStyles,
  type ButtonVariant,
  type ButtonSize,
} from "./button.styles";

export interface ButtonProps
  extends ComponentPropsWithRef<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  loadingText?: string;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export function Button({
  children,
  variant = "primary",
  size = "md",
  isLoading = false,
  loadingText = "Loading...",
  fullWidth = false,
  leftIcon,
  rightIcon,
  disabled = false,
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading || undefined}
      className={getButtonStyles({
        variant,
        size,
        fullWidth,
        className,
      })}
    >
      {isLoading ? (
        <>
          <LoaderCircle
            className="size-5 shrink-0 animate-spin motion-reduce:animate-none"
            aria-hidden="true"
          />

          <span role="status">{loadingText}</span>
        </>
      ) : (
        <>
          {leftIcon && (
            <span
              className="inline-flex shrink-0"
              aria-hidden="true"
            >
              {leftIcon}
            </span>
          )}

          {children}

          {rightIcon && (
            <span
              className="inline-flex shrink-0"
              aria-hidden="true"
            >
              {rightIcon}
            </span>
          )}
        </>
      )}
    </button>
  );
}
