"use client";

import React, { useId, useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { SidebarWidgetItem } from "../portal-data";
import styles from "./SidebarTabbedWidget.module.css";

export interface SidebarTabbedWidgetProps {
  id?: string;
  heading?: string;
  scheduleItems: ReadonlyArray<SidebarWidgetItem>;
  schedulePageSize?: number;
  documentItems: ReadonlyArray<SidebarWidgetItem>;
}

const TAB_KEYS = ["schedule", "documents"] as const;
type TabKey = (typeof TAB_KEYS)[number];

export function SidebarTabbedWidget({
  id,
  heading = "Lịch công tác & Văn bản",
  scheduleItems,
  schedulePageSize = 3,
  documentItems,
}: SidebarTabbedWidgetProps) {
  const baseId = useId();
  const [activeTab, setActiveTab] = useState<TabKey>("schedule");
  const [schedulePage, setSchedulePage] = useState(1);
  const tabRefs = useRef<Record<TabKey, HTMLButtonElement | null>>({
    schedule: null,
    documents: null,
  });

  const effectivePageSize = Math.max(1, schedulePageSize);
  const totalPages = Math.max(1, Math.ceil(scheduleItems.length / effectivePageSize));
  const safePage = Math.min(schedulePage, totalPages);
  const startIndex = (safePage - 1) * effectivePageSize;
  const visibleSchedule = scheduleItems.slice(startIndex, startIndex + effectivePageSize);

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    currentIndex: number
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % TAB_KEYS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + TAB_KEYS.length) % TAB_KEYS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = TAB_KEYS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetTab = TAB_KEYS[nextIndex];
      setActiveTab(targetTab);
      tabRefs.current[targetTab]?.focus();
    }
  };

  const tabs: ReadonlyArray<{ key: TabKey; label: string }> = [
    { key: "schedule", label: "Lịch công tác" },
    { key: "documents", label: "Văn bản mới" },
  ];

  return (
    <section id={id} aria-labelledby={`${baseId}-heading`} className={styles.card}>
      <div className={styles.cardHead}>
        <h2 id={`${baseId}-heading`} className={styles.cardTitle}>
          {heading}
        </h2>
      </div>

      <div role="tablist" aria-label={heading} className={styles.tabList}>
        {tabs.map((tab, index) => {
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              ref={(el) => {
                tabRefs.current[tab.key] = el;
              }}
              id={`${baseId}-tab-${tab.key}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`${baseId}-panel-${tab.key}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveTab(tab.key)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={isActive ? `${styles.tabBtn} ${styles.tabBtnActive}` : styles.tabBtn}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "schedule" ? (
        <div
          id={`${baseId}-panel-schedule`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-schedule`}
          className={styles.tabPanel}
        >
          <div className={styles.rowList}>
            {visibleSchedule.map((item) => (
              <Link key={item.id} href={item.href} className={styles.textRow}>
                <span className={styles.rowTitle}>{item.title}</span>
                {item.date ? <span className={styles.rowDate}>{item.date}</span> : null}
              </Link>
            ))}
          </div>

          {totalPages > 1 ? (
            <nav aria-label="Phân trang Lịch công tác" className={styles.pagination}>
              {Array.from({ length: totalPages }, (_, index) => {
                const pageNumber = index + 1;
                const isCurrent = pageNumber === safePage;
                return (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => setSchedulePage(pageNumber)}
                    aria-current={isCurrent ? "page" : undefined}
                    className={
                      isCurrent ? `${styles.pageBtn} ${styles.pageBtnActive}` : styles.pageBtn
                    }
                  >
                    {pageNumber}
                  </button>
                );
              })}
            </nav>
          ) : null}
        </div>
      ) : (
        <div
          id={`${baseId}-panel-documents`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-documents`}
          className={styles.tabPanel}
        >
          <ul className={styles.simpleList}>
            {documentItems.map((item) => (
              <li key={item.id} className={styles.simpleItem}>
                <Link href={item.href} className={styles.simpleLink}>
                  <ChevronRight size={14} aria-hidden="true" className={styles.chevron} />
                  <span className={styles.simpleTitle}>{item.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

