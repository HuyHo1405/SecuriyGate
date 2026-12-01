import * as React from "react";
import { cx } from "../../utils/cx";
import styles from "./Button.module.css";

export type ButtonVariant = "primary" | "accent" | "outline" | "danger";
export type ButtonSize = "sm" | "md";

export interface GetButtonClassNameOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

const VARIANT_CLASS_MAP: Record<ButtonVariant, string> = {
  primary: styles.variantPrimary,
  accent: styles.variantAccent,
  outline: styles.variantOutline,
  danger: styles.variantDanger,
};

const SIZE_CLASS_MAP: Record<ButtonSize, string> = {
  sm: styles.sizeSm,
  md: styles.sizeMd,
};

/**
 * Builds the token-backed Button class string for reuse on <Link> or <a> elements.
 */
export function getButtonClassName(options: GetButtonClassNameOptions = {}): string {
  const {
    variant = "primary",
    size = "md",
    fullWidth = false,
    className,
  } = options;

  return cx(
    styles.btn,
    SIZE_CLASS_MAP[size],
    VARIANT_CLASS_MAP[variant],
    fullWidth && styles.fullWidth,
    className
  );
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

/**
 * Primary action button bound to --comp-button-* Tier 3 design tokens.
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      fullWidth = false,
      loading = false,
      leftIcon,
      rightIcon,
      type = "button",
      disabled,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const isDisabled = Boolean(disabled || loading);

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || undefined}
        className={getButtonClassName({ variant, size, fullWidth, className })}
        {...props}
      >
        {loading ? (
          <span className={styles.spinner} aria-hidden="true" />
        ) : (
          leftIcon && (
            <span className={styles.icon} aria-hidden="true">
              {leftIcon}
            </span>
          )
        )}
        <span className={styles.label}>{children}</span>
        {!loading && rightIcon && (
          <span className={styles.icon} aria-hidden="true">
            {rightIcon}
          </span>
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
