import * as React from "react";
import { cx } from "../../utils/cx";
import styles from "./Card.module.css";

export type CardVariant = "default" | "subtle";
export type CardAccent =
  | "none"
  | "top-accent"
  | "top-primary"
  | "left-accent"
  | "left-primary";
export type CardPadding = "none" | "sm" | "md";
export type CardElement = "div" | "article" | "section";

export interface CardProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  variant?: CardVariant;
  accent?: CardAccent;
  padding?: CardPadding;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  headerAction?: React.ReactNode;
  footer?: React.ReactNode;
  as?: CardElement;
  children?: React.ReactNode;
}

const VARIANT_CLASS_MAP: Record<CardVariant, string> = {
  default: styles.variantDefault,
  subtle: styles.variantSubtle,
};

const PADDING_CLASS_MAP: Record<CardPadding, string> = {
  none: styles.paddingNone,
  sm: styles.paddingSm,
  md: styles.paddingMd,
};

const ACCENT_CLASS_MAP: Record<CardAccent, string | undefined> = {
  none: undefined,
  "top-accent": styles.accentTopAccent,
  "top-primary": styles.accentTopPrimary,
  "left-accent": styles.accentLeftAccent,
  "left-primary": styles.accentLeftPrimary,
};

/**
 * Token-backed surface container with container-query header responsiveness.
 */
export function Card({
  variant = "default",
  accent = "none",
  padding = "md",
  title,
  subtitle,
  headerAction,
  footer,
  as: Component = "div",
  className,
  children,
  ...props
}: CardProps) {
  const hasHeader = Boolean(title || subtitle || headerAction);

  return (
    <Component
      className={cx(
        styles.card,
        VARIANT_CLASS_MAP[variant],
        PADDING_CLASS_MAP[padding],
        ACCENT_CLASS_MAP[accent],
        className
      )}
      {...props}
    >
      {hasHeader && (
        <div className={styles.header}>
          <div className={styles.headerText}>
            {title && (
              <div className={cx("type-heading-h3", styles.title)}>{title}</div>
            )}
            {subtitle && (
              <div className={cx("type-body-sm", styles.subtitle)}>
                {subtitle}
              </div>
            )}
          </div>
          {headerAction && (
            <div className={styles.headerAction}>{headerAction}</div>
          )}
        </div>
      )}

      {children !== undefined && children !== null && (
        <div className={styles.body}>{children}</div>
      )}

      {footer && <div className={styles.footer}>{footer}</div>}
    </Component>
  );
}
