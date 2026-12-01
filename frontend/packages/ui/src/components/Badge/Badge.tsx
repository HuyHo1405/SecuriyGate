import * as React from "react";
import { cx } from "../../utils/cx";
import styles from "./Badge.module.css";

export type BadgeVariant =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "brand"
  | "neutral";

export type BadgeSize = "sm" | "md";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
}

const VARIANT_CLASS_MAP: Record<BadgeVariant, string> = {
  success: styles.variantSuccess,
  warning: styles.variantWarning,
  danger: styles.variantDanger,
  info: styles.variantInfo,
  brand: styles.variantBrand,
  neutral: styles.variantNeutral,
};

const SIZE_CLASS_MAP: Record<BadgeSize, string> = {
  sm: styles.sizeSm,
  md: styles.sizeMd,
};

/**
 * Compact status or category indicator backed by --comp-badge-* Tier 3 tokens.
 */
export function Badge({
  variant = "neutral",
  size = "md",
  dot = false,
  icon,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cx(
        styles.badge,
        SIZE_CLASS_MAP[size],
        VARIANT_CLASS_MAP[variant],
        className
      )}
      {...props}
    >
      {dot && <span className={styles.dot} aria-hidden="true" />}
      {icon && (
        <span className={styles.icon} aria-hidden="true">
          {icon}
        </span>
      )}
      <span className={styles.label}>{children}</span>
    </span>
  );
}
