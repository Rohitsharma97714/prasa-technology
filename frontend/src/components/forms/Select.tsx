
import {
  useId,
  type ComponentPropsWithRef,
} from "react";

import { cn } from "@/lib/utils";

export interface SelectOption {
  label: string;
  value: string;
}

interface SelectProps
  extends ComponentPropsWithRef<"select"> {
  label: string;
  options: SelectOption[];
  placeholder?: string;
  error?: string;
}

export function Select({
  label,
  options,
  placeholder,
  error,
  id,
  required,
  className,
  ...props
}: SelectProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  const describedBy = [
    props["aria-describedby"],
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

      <select
        {...props}
        id={inputId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy || undefined}
        className={cn(
          "min-h-12 w-full rounded-md border bg-white px-4 py-3 text-base",
          error ? "border-error" : "border-border",
          className
        )}
      >
        {placeholder && (
          <option value="">
            {placeholder}
          </option>
        )}

        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
          >
            {option.label}
          </option>
        ))}
      </select>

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
