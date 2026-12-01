import * as React from "react";
import { cx } from "../../utils/cx";
import styles from "./Table.module.css";

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  ariaLabel?: string;
  minWidth?: string;
  wrapperClassName?: string;
  children: React.ReactNode;
}

/**
 * Horizontally scrollable data table wrapper bound to --comp-table-* Tier 3 tokens.
 */
export function Table({
  ariaLabel = "Bảng dữ liệu",
  minWidth,
  wrapperClassName,
  className,
  style,
  children,
  ...props
}: TableProps) {
  const tableStyle = minWidth ? { minWidth, ...style } : style;

  return (
    <div
      className={cx(styles.wrapper, wrapperClassName)}
      data-scroll-container="true"
      role="region"
      tabIndex={0}
      aria-label={ariaLabel}
    >
      <table
        className={cx(styles.table, className)}
        style={tableStyle}
        {...props}
      >
        {children}
      </table>
    </div>
  );
}

export type TableHeadProps = React.HTMLAttributes<HTMLTableSectionElement>;

export function TableHead({ className, ...props }: TableHeadProps) {
  return <thead className={cx(styles.head, className)} {...props} />;
}

export type TableBodyProps = React.HTMLAttributes<HTMLTableSectionElement>;

export function TableBody({ className, ...props }: TableBodyProps) {
  return <tbody className={cx(styles.body, className)} {...props} />;
}

export type TableRowProps = React.HTMLAttributes<HTMLTableRowElement>;

export function TableRow({ className, ...props }: TableRowProps) {
  return <tr className={cx(styles.row, className)} {...props} />;
}

export type TableCellAlign = "left" | "center" | "right";

const ALIGN_CLASS_MAP: Record<TableCellAlign, string> = {
  left: styles.alignLeft,
  center: styles.alignCenter,
  right: styles.alignRight,
};

export interface TableHeaderCellProps
  extends React.ThHTMLAttributes<HTMLTableCellElement> {
  align?: TableCellAlign;
}

export function TableHeaderCell({
  align = "left",
  scope = "col",
  className,
  ...props
}: TableHeaderCellProps) {
  return (
    <th
      scope={scope}
      className={cx(styles.headCell, ALIGN_CLASS_MAP[align], className)}
      {...props}
    />
  );
}

export interface TableCellProps
  extends React.TdHTMLAttributes<HTMLTableCellElement> {
  align?: TableCellAlign;
}

export function TableCell({
  align = "left",
  className,
  ...props
}: TableCellProps) {
  return (
    <td
      className={cx(styles.cell, ALIGN_CLASS_MAP[align], className)}
      {...props}
    />
  );
}

export interface TableEmptyStateProps {
  colSpan: number;
  title: string;
  description?: string;
}

export function TableEmptyState({
  colSpan,
  title,
  description,
}: TableEmptyStateProps) {
  return (
    <tr className={styles.row}>
      <td colSpan={colSpan} className={styles.emptyCell}>
        <div className={styles.emptyContent}>
          <span className={cx("type-label-base", styles.emptyTitle)}>
            {title}
          </span>
          {description && (
            <span className={cx("type-body-sm", styles.emptyDesc)}>
              {description}
            </span>
          )}
        </div>
      </td>
    </tr>
  );
}
