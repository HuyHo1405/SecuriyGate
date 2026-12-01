import * as React from "react";
import { cx } from "../../utils/cx";
import styles from "./Layout.module.css";

export type StackDirection = "row" | "column";
export type StackGap =
  | "none"
  | "inline"
  | "stack-sm"
  | "stack-md"
  | "grid-gap"
  | "section-gap";
export type StackAlign = "stretch" | "start" | "center" | "end";
export type StackJustify = "start" | "center" | "end" | "between";
export type StackElement = "div" | "section" | "header" | "main" | "nav";

export interface StackProps extends React.HTMLAttributes<HTMLElement> {
  direction?: StackDirection;
  gap?: StackGap;
  align?: StackAlign;
  justify?: StackJustify;
  wrap?: boolean;
  as?: StackElement;
  children: React.ReactNode;
}

const DIRECTION_CLASS_MAP: Record<StackDirection, string> = {
  row: styles.dirRow,
  column: styles.dirColumn,
};

const GAP_CLASS_MAP: Record<StackGap, string> = {
  none: styles.gapNone,
  inline: styles.gapInline,
  "stack-sm": styles.gapStackSm,
  "stack-md": styles.gapStackMd,
  "grid-gap": styles.gapGridGap,
  "section-gap": styles.gapSectionGap,
};

const ALIGN_CLASS_MAP: Record<StackAlign, string> = {
  stretch: styles.alignStretch,
  start: styles.alignStart,
  center: styles.alignCenter,
  end: styles.alignEnd,
};

const JUSTIFY_CLASS_MAP: Record<StackJustify, string> = {
  start: styles.justifyStart,
  center: styles.justifyCenter,
  end: styles.justifyEnd,
  between: styles.justifyBetween,
};

/**
 * Flex layout primitive locked to semantic spacing tokens with overflow protection.
 */
export function Stack({
  direction = "column",
  gap = "stack-md",
  align = "stretch",
  justify = "start",
  wrap = false,
  as: Component = "div",
  className,
  children,
  ...props
}: StackProps) {
  return (
    <Component
      className={cx(
        styles.stack,
        DIRECTION_CLASS_MAP[direction],
        GAP_CLASS_MAP[gap],
        ALIGN_CLASS_MAP[align],
        JUSTIFY_CLASS_MAP[justify],
        wrap && styles.wrap,
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}

export type ContainerSize = "narrow" | "default" | "wide";
export type ContainerElement = "div" | "main" | "section";

export interface ContainerProps extends React.HTMLAttributes<HTMLElement> {
  size?: ContainerSize;
  as?: ContainerElement;
  children: React.ReactNode;
}

const CONTAINER_SIZE_MAP: Record<ContainerSize, string> = {
  narrow: styles.sizeNarrow,
  default: styles.sizeDefault,
  wide: styles.sizeWide,
};

/**
 * Responsive centered page/section container with --space-layout-page-x gutters.
 */
export function Container({
  size = "default",
  as: Component = "div",
  className,
  children,
  ...props
}: ContainerProps) {
  return (
    <Component
      className={cx(styles.container, CONTAINER_SIZE_MAP[size], className)}
      {...props}
    >
      {children}
    </Component>
  );
}
