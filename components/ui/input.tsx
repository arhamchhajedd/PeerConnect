/**
 * Accessible labeled text input primitive with helper text and alert error messaging.
 */

import type { InputHTMLAttributes, ReactElement } from "react";

export interface InputFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  label: string;
  error?: string;
  helperText?: string;
}

/**
 * Renders a labeled PeerConnect input field with linked `aria-describedby` error/helper text.
 */
export function InputField({
  id,
  label,
  error,
  helperText,
  className = "",
  ...props
}: InputFieldProps): ReactElement {
  const errorId = error ? `${id}-error` : undefined;
  const helperId = helperText ? `${id}-helper` : undefined;
  const describedBy =
    [errorId, helperId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-xs font-bold uppercase tracking-[0.06em] text-ink"
      >
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={`h-12 w-full rounded-2xl border-2 bg-surface px-4 text-sm font-semibold text-ink placeholder:font-normal placeholder:text-muted-foreground/45 transition-all disabled:cursor-not-allowed disabled:opacity-55 ${
          error
            ? "border-coral focus:shadow-[3px_3px_0_#f26a7a]"
            : "border-ink focus:shadow-[3px_3px_0_#141414]"
        } ${className}`}
        {...props}
      />
      {helperText && !error ? (
        <p id={helperId} className="text-xs font-medium text-muted-foreground">
          {helperText}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-xs font-bold text-coral">
          {error}
        </p>
      ) : null}
    </div>
  );
}
