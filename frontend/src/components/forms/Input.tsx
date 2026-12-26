
import {
  useId,
  type ComponentPropsWithRef,
} from "react";

import { cn } from "@/lib/utils";

interface InputProps
  extends ComponentPropsWithRef<"input"> {
  label: string;
  error?: string;
  hint?: string;
}

export function Input({
  label,
  error,
  hint,
  id,
  required,
  className,
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const describedBy = [
    props["aria-describedby"],
    hint ? `${inputId}-hint` : undefined,
    error ? `${inputId}-error` : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="min-w-0">
      <label
        htmlFor={inputId}
        className="mb-2 block text-sm font-medium text-navy"
      >
        {label}

        {required && (
          <span className="ml-1 text-error">*</span>
        )}
      </label>

      <input
        {...props}
        id={inputId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
        className={cn(
          "min-h-12 w-full rounded-md border bg-white px-4 py-3 text-base text-foreground placeholder:text-muted/80 disabled:cursor-not-allowed disabled:bg-light-gray",
          error
            ? "border-error"
            : "border-border hover:border-primary/40",
          className
        )}
      />

      {hint && (
        <p
          id={`${inputId}-hint`}
          className="mt-2 text-xs text-muted"
        >
          {hint}
        </p>
      )}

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
