
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

import {
  getButtonStyles,
  type ButtonVariant,
  type ButtonSize,
} from "./button.styles";

export interface LinkButtonProps
  extends ComponentProps<typeof Link> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export function LinkButton({
  children,
  variant = "primary",
  size = "md",
  fullWidth = false,
  leftIcon,
  rightIcon,
  className,
  ...props
}: LinkButtonProps) {
  return (
    <Link
      {...props}
      className={getButtonStyles({
        variant,
        size,
        fullWidth,
        className,
      })}
    >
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
    </Link>
  );
}
