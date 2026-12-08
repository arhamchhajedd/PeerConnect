/**
 * Sticker-styled accessible button primitive supporting loading and variant states.
 */

import type { ButtonHTMLAttributes, ReactElement } from "react";

type ButtonVariant =
  | "primary"
  | "lavender"
  | "mustard"
  | "coral"
  | "secondary"
  | "ghost";
type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  loadingText?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "sticker-pill bg-charcoal text-white hover:bg-[#2d2d2d]",
  lavender: "sticker-pill bg-lavender text-ink hover:bg-[#b59cfc]",
  mustard: "sticker-pill bg-mustard text-ink hover:bg-[#f7b33d]",
  coral: "sticker-pill bg-coral text-ink hover:bg-[#f47b89]",
  secondary: "sticker-pill bg-surface text-ink hover:bg-cream",
  ghost:
    "rounded-full bg-transparent text-muted-foreground hover:bg-surface-muted hover:text-ink",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-9 px-4 text-xs font-bold",
  md: "h-11 px-5 text-sm font-bold",
  lg: "h-12 px-6 text-sm font-extrabold",
};

/**
 * Renders a tactile PeerConnect sticker button with accessible busy/disabled semantics.
 */
export function Button({
  variant = "primary",
  size = "md",
  isLoading = false,
  loadingText,
  disabled,
  className = "",
  children,
  type = "button",
  ...props
}: ButtonProps): ReactElement {
  const isDisabled = disabled || isLoading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      className={`inline-flex items-center justify-center gap-2 tracking-[-0.01em] cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <>
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
          <span>{loadingText ?? children}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
