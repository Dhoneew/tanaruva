import * as React from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "destructive"
  | "destructive-outline"
  | "light"
  | "light-outline"
  | "ghost";

export type ButtonSize = "sm" | "md" | "lg";

const BASE_CLASSES =
  "inline-flex items-center justify-center gap-2 rounded-full font-sans font-semibold whitespace-nowrap transition-[transform,background-color,box-shadow,opacity,color] duration-300 ease-out select-none cursor-pointer disabled:pointer-events-none disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-ink text-surface shadow-btn hover:-translate-y-0.5 hover:shadow-card-sm hover:opacity-95 active:translate-y-0 active:scale-[0.98]",
  secondary:
    "border-[1.5px] border-ink bg-transparent text-ink hover:-translate-y-0.5 hover:bg-surface-soft active:translate-y-0 active:scale-[0.98]",
  destructive:
    "bg-danger text-surface shadow-btn hover:-translate-y-0.5 hover:opacity-95 active:translate-y-0 active:scale-[0.98]",
  "destructive-outline":
    "border-[1.5px] border-danger bg-transparent text-danger hover:bg-penuh-bg active:scale-[0.98]",
  light:
    "bg-surface text-ink shadow-btn hover:-translate-y-0.5 hover:bg-surface-soft hover:shadow-card-sm active:translate-y-0 active:scale-[0.98]",
  "light-outline":
    "border-[1.5px] border-surface bg-transparent text-surface hover:bg-surface/10 active:scale-[0.98]",
  ghost:
    "bg-transparent text-ink hover:bg-surface-soft active:scale-[0.98]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-11 px-4 text-xs sm:min-h-9",
  md: "min-h-11 px-5 text-sm",
  lg: "min-h-12 px-6 text-sm",
};

export function buttonVariants({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
} = {}): string {
  return [
    BASE_CLASSES,
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  isLoading?: boolean;
  loadingLabel?: string;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      variant = "primary",
      size = "md",
      fullWidth = false,
      isLoading = false,
      loadingLabel,
      disabled,
      className = "",
      type = "button",
      children,
      ...props
    },
    ref
  ) {
    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || isLoading}
        aria-busy={isLoading || undefined}
        className={buttonVariants({ variant, size, fullWidth, className })}
        {...props}
      >
        {isLoading ? (
          <>
            <span
              aria-hidden="true"
              className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
            />
            <span>{loadingLabel ?? children}</span>
          </>
        ) : (
          children
        )}
      </button>
    );
  }
);
