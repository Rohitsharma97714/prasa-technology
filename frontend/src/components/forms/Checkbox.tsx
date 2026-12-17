
import {
  useId,
  type ReactNode,
  type ComponentPropsWithRef,
} from "react";

import { cn } from "@/lib/utils";

interface CheckboxProps
  extends Omit<
    ComponentPropsWithRef<"input">,
    "type"
  > {
  label: ReactNode;
  error?: string;
}

export function Checkbox({
  label,
  error,
  id,
  className,
  required,
  ...props
}: CheckboxProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const describedBy = [
    props["aria-describedby"],
    error ? `${inputId}-error` : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <div className="flex min-h-11 items-start gap-3">
        <input
          {...props}
          id={inputId}
          type="checkbox"
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={cn(
            "mt-1 size-5 shrink-0 cursor-pointer accent-primary",
            className
          )}
        />

        <label
          htmlFor={inputId}
          className="cursor-pointer text-sm leading-relaxed text-foreground"
        >
          {label}

          {required && (
            <span className="ml-1 text-error">*</span>
          )}
        </label>
      </div>

      {error && (
        <p
          id={`${inputId}-error`}
          className="mt-2 text-sm text-error"
        >
          {error}
        </p>
      )}
    </div>
  );
}
