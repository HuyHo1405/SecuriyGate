import * as React from "react";
import { cx } from "../../utils/cx";
import styles from "./Text.module.css";

export type TextVariant =
  | "display-brand"
  | "display-hero"
  | "display-tagline"
  | "heading-h1"
  | "heading-h2"
  | "heading-h3"
  | "heading-subtitle"
  | "body-lg"
  | "body-base"
  | "body-sm"
  | "label-eyebrow"
  | "label-base"
  | "label-caption";

export type TextTone =
  | "primary"
  | "body"
  | "muted"
  | "brand"
  | "inverse"
  | "success"
  | "warning"
  | "danger"
  | "info";

export type TextElement =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "p"
  | "span"
  | "div"
  | "label";

export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  variant?: TextVariant;
  tone?: TextTone;
  as?: TextElement;
  truncate?: boolean;
  wrap?: "normal" | "anywhere";
  children: React.ReactNode;
}

const TONE_CLASS_MAP: Record<TextTone, string> = {
  primary: styles.tonePrimary,
  body: styles.toneBody,
  muted: styles.toneMuted,
  brand: styles.toneBrand,
  inverse: styles.toneInverse,
  success: styles.toneSuccess,
  warning: styles.toneWarning,
  danger: styles.toneDanger,
  info: styles.toneInfo,
};

function getDefaultElement(variant: TextVariant): TextElement {
  switch (variant) {
    case "display-brand":
    case "display-hero":
    case "heading-h1":
      return "h1";
    case "heading-h2":
      return "h2";
    case "heading-h3":
      return "h3";
    case "heading-subtitle":
    case "body-lg":
    case "body-base":
    case "body-sm":
      return "p";
    default:
      return "span";
  }
}

function getDefaultTone(variant: TextVariant): TextTone {
  return variant.startsWith("body-") ? "body" : "primary";
}

/**
 * Semantic typography wrapper bound to generated `.type-*` classes and semantic text tones.
 */
export function Text({
  variant = "body-base",
  tone,
  as,
  truncate = false,
  wrap = "normal",
  className,
  children,
  ...props
}: TextProps) {
  const Component = as ?? getDefaultElement(variant);
  const resolvedTone = tone ?? getDefaultTone(variant);

  return (
    <Component
      className={cx(
        `type-${variant}`,
        styles.text,
        TONE_CLASS_MAP[resolvedTone],
        truncate && styles.truncate,
        wrap === "anywhere" && styles.wrapAnywhere,
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}
