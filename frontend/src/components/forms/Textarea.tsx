
import {
  useId,
  type ComponentPropsWithRef,
} from "react";

import { cn } from "@/lib/utils";

interface TextareaProps
  extends ComponentPropsWithRef<"textarea"> {
  label: string;
  error?: string;
}

export function Textarea({
  label,
  error,
  id,
  required,
  className,
  ...props
}: TextareaProps) {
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
      <label
        htmlFor={inputId}
        className="mb-2 block text-sm font-medium text-navy"
      >
        {label}

        {required && (
          <span className="ml-1 text-error">*</span>
        )}
      </label>

      <textarea
        {...props}
        id={inputId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
        className={cn(
          "min-h-36 w-full resize-y rounded-md border bg-white px-4 py-3 text-base leading-relaxed placeholder:text-muted/80",
          error ? "border-error" : "border-border",
          className
        )}
      />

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
