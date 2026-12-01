"use client";

import React, { useEffect, useState } from "react";
import { ChevronDown, List } from "lucide-react";
import styles from "./ArticleToc.module.css";

export interface ArticleTocItem {
  id: string;
  label: string;
}

export interface ArticleTocProps {
  items: ReadonlyArray<ArticleTocItem>;
}

export function ArticleToc({ items }: ArticleTocProps) {
  const [activeId, setActiveId] = useState<string>(items[0]?.id ?? "");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (items.length === 0) return;
    setActiveId(items[0].id);

    if (typeof IntersectionObserver === "undefined") {
      return;
    }

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          );

        if (visibleEntries.length > 0) {
          setActiveId(visibleEntries[0].target.id);
        }
      },
      {
        rootMargin: "-96px 0px -65% 0px",
        threshold: 0,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <aside aria-label="Mục lục bài viết" className={styles.tocRail}>
      <div data-testid="article-toc-sticky" className={styles.stickyBox}>
        <button
          type="button"
          className={styles.mobileToggle}
          aria-expanded={mobileOpen}
          aria-controls="article-toc-list"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          <span className={styles.mobileToggleLabel}>
            <List size={16} aria-hidden="true" />
            <span>Mục lục bài viết ({items.length} mục)</span>
          </span>
          <ChevronDown
            size={16}
            aria-hidden="true"
            className={
              mobileOpen ? `${styles.chevron} ${styles.chevronOpen}` : styles.chevron
            }
          />
        </button>

        <nav
          id="article-toc-list"
          aria-label="Điều hướng đề mục bài viết"
          className={
            mobileOpen ? `${styles.tocNav} ${styles.tocNavOpen}` : styles.tocNav
          }
        >
          <p className={styles.tocTitle}>Mục lục bài viết</p>
          <ul className={styles.tocList}>
            {items.map((item) => {
              const isActive = item.id === activeId;
              return (
                <li key={item.id} className={styles.tocItem}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? "location" : undefined}
                    onClick={() => {
                      setActiveId(item.id);
                      setMobileOpen(false);
                    }}
                    className={
                      isActive
                        ? `${styles.tocLink} ${styles.tocLinkActive}`
                        : styles.tocLink
                    }
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}

