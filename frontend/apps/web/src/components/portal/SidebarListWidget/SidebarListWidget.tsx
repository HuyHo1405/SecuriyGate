"use client";

import React, { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import type { SidebarWidgetItem } from "../portal-data";
import styles from "./SidebarListWidget.module.css";

export type SidebarListVariant = "simpleList" | "textOnly" | "withThumbnail";

export interface SidebarListWidgetProps {
  id?: string;
  title: string;
  variant: SidebarListVariant;
  items: ReadonlyArray<SidebarWidgetItem>;
  moreHref?: string;
  pageSize?: number;
}

export function SidebarListWidget({
  id,
  title,
  variant,
  items,
  moreHref,
  pageSize,
}: SidebarListWidgetProps) {
  const headingId = useId();
  const [currentPage, setCurrentPage] = useState(1);

  const effectivePageSize =
    typeof pageSize === "number" && pageSize > 0 ? pageSize : items.length;
  const totalPages = Math.max(1, Math.ceil(items.length / effectivePageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * effectivePageSize;
  const visibleItems = items.slice(startIndex, startIndex + effectivePageSize);

  return (
    <section id={id} aria-labelledby={headingId} className={styles.card}>
      <div className={styles.cardHead}>
        <h2 id={headingId} className={styles.cardTitle}>
          {title}
        </h2>
        {moreHref ? (
          <Link href={moreHref} className={styles.moreLink}>
            <span>Xem tiếp</span>
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        ) : null}
      </div>

      {variant === "simpleList" ? (
        <ul className={styles.simpleList}>
          {visibleItems.map((item) => (
            <li key={item.id} className={styles.simpleItem}>
              <Link href={item.href} className={styles.simpleLink}>
                <ChevronRight size={14} aria-hidden="true" className={styles.chevron} />
                <span className={styles.simpleTitle}>{item.title}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      {variant === "textOnly" ? (
        <div className={styles.rowList}>
          {visibleItems.map((item) => (
            <Link key={item.id} href={item.href} className={styles.textRow}>
              <span className={styles.rowTitle}>{item.title}</span>
              {item.date ? <span className={styles.rowDate}>{item.date}</span> : null}
            </Link>
          ))}
        </div>
      ) : null}

      {variant === "withThumbnail" ? (
        <div className={styles.rowList}>
          {visibleItems.map((item) => (
            <Link key={item.id} href={item.href} className={styles.thumbRow}>
              <span className={styles.miniThumbStage} aria-hidden="true">
                {item.thumbnail ? (
                  <Image
                    src={item.thumbnail}
                    alt=""
                    width={32}
                    height={32}
                    unoptimized
                    className={styles.miniThumb}
                  />
                ) : null}
              </span>
              <span className={styles.rowTitle}>{item.title}</span>
            </Link>
          ))}
        </div>
      ) : null}

      {totalPages > 1 ? (
        <nav aria-label={`Phân trang ${title}`} className={styles.pagination}>
          {Array.from({ length: totalPages }, (_, index) => {
            const pageNumber = index + 1;
            const isActive = pageNumber === safePage;
            return (
              <button
                key={pageNumber}
                type="button"
                onClick={() => setCurrentPage(pageNumber)}
                aria-current={isActive ? "page" : undefined}
                className={isActive ? `${styles.pageBtn} ${styles.pageBtnActive}` : styles.pageBtn}
              >
                {pageNumber}
              </button>
            );
          })}
        </nav>
      ) : null}
    </section>
  );
}

