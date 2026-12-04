"use client";

import React, { useId, useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { LinkBankTab } from "../portal-data";
import styles from "./LinkBankTabs.module.css";

export interface LinkBankTabsProps {
  tabs: ReadonlyArray<LinkBankTab>;
}

export function LinkBankTabs({ tabs }: LinkBankTabsProps) {
  const baseId = useId();
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  if (tabs.length === 0) return null;

  const safeIndex = Math.min(activeIndex, tabs.length - 1);
  const activeTab = tabs[safeIndex] ?? tabs[0];

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      setActiveIndex(nextIndex);
      tabRefs.current[nextIndex]?.focus();
    }
  };

  return (
    <section
      id="lien-ket-trang"
      aria-labelledby={`${baseId}-heading`}
      className={styles.card}
    >
      <div className={styles.cardHead}>
        <h2 id={`${baseId}-heading`} className={styles.cardTitle}>
          Liên kết trang thông tin
        </h2>
      </div>

      <div role="tablist" aria-label="Nhóm cơ quan liên kết" className={styles.tabList}>
        {tabs.map((tab, index) => {
          const isActive = index === safeIndex;
          const tabId = `${baseId}-tab-${tab.id}`;
          const panelId = `${baseId}-panel-${tab.id}`;
          return (
            <button
              key={tab.id}
              ref={(el) => {
                tabRefs.current[index] = el;
              }}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={panelId}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveIndex(index)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={isActive ? `${styles.tabBtn} ${styles.tabBtnActive}` : styles.tabBtn}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        id={`${baseId}-panel-${activeTab.id}`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${activeTab.id}`}
        className={styles.linkGrid}
      >
        {activeTab.agencies.map((agency) => (
          <Link key={agency.id} href={agency.href} className={styles.agencyLink}>
            <ChevronRight size={14} aria-hidden="true" className={styles.agencyIcon} />
            <span className={styles.agencyName}>{agency.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

