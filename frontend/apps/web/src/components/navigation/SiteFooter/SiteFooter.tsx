"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Text } from "@repo/ui";
import { BrandLogoText } from "@/components/brand";
import { FOOTER_NAV_COLUMNS } from "./footer-nav-data";
import styles from "./SiteFooter.module.css";

type FooterRevealState = "idle" | "hidden" | "visible";

export function SiteFooter() {
  const footerRef = useRef<HTMLElement>(null);
  const [revealState, setRevealState] = useState<FooterRevealState>("idle");

  useEffect(() => {
    const el = footerRef.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion || typeof IntersectionObserver === "undefined") {
      setRevealState("visible");
      return;
    }

    setRevealState("hidden");

    let rafId: number | null = null;
    const observer = new IntersectionObserver(
      (entries) => {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }

        const isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) {
          rafId = window.requestAnimationFrame(() => {
            rafId = null;
            setRevealState("visible");
          });
        } else {
          setRevealState("hidden");
        }
      },
      {
        threshold: 0.01,
        rootMargin: "0px",
      }
    );

    observer.observe(el);

    return () => {
      observer.disconnect();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <footer
      ref={footerRef}
      className={styles.footer}
      data-testid="site-footer"
      data-reveal={revealState}
    >
      <div className={styles.footerGrid}>
        {/* Cols 1-6: Oversized Rural-Safe Display Wordmark + Bottom Metadata */}
        <div className={styles.brandCol} data-testid="footer-brand-col">
          <Link
            href="/"
            className={styles.brandLink}
            aria-label="Trang chủ Rural-Safe"
          >
            <BrandLogoText height={132} className={styles.brandWordmark} />
          </Link>

          <div className={styles.brandMeta}>
            <Text variant="label-caption" tone="muted">
              Trực ban an ninh cơ sở: 24/7 · Đồng bộ UBND & Công an xã
            </Text>
            <Text variant="label-caption" tone="muted">
              © 2026 Rural-Safe · SecurityGate Frontend
            </Text>
          </div>
        </div>

        {/* Cols 7-8, 9-10, 11-12: 3 Equal 2-Col Columns x 6 Link Rows */}
        {FOOTER_NAV_COLUMNS.map((column, colIdx) => (
          <nav
            key={column.id}
            data-testid={`footer-col-${colIdx}`}
            aria-labelledby={`footer-heading-${column.id}`}
            className={styles.linkCol}
          >
            <h2
              id={`footer-heading-${column.id}`}
              className={styles.colHeading}
            >
              {column.title}
            </h2>

            <ul className={styles.colList}>
              {column.links.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={styles.footerLink}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
