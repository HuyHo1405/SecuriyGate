"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Check, Copy, Printer } from "lucide-react";
import { Card } from "@repo/ui";
import { ARTICLE_PUBLISHER_INFO } from "../article-data";
import styles from "./ArticleShareRail.module.css";

export interface ArticleShareRailProps {
  articleTitle: string;
}

export function ArticleShareRail({ articleTitle }: ArticleShareRailProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2400);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const handleCopyLink = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      }
      setCopied(true);
    } catch {
      setCopied(true);
    }
  };

  const handlePrint = () => {
    if (typeof window !== "undefined" && typeof window.print === "function") {
      window.print();
    }
  };

  return (
    <aside
      aria-label="Thông tin đơn vị và chia sẻ"
      className={styles.rail}
    >
      <div data-testid="article-share-sticky" className={styles.stickyBox}>
        <Card variant="default" padding="sm">
          <div className={styles.aboutBody}>
            <div className={styles.aboutThumbFrame}>
              <Image
                src={ARTICLE_PUBLISHER_INFO.image}
                alt={ARTICLE_PUBLISHER_INFO.imageAlt}
                fill
                sizes="260px"
                unoptimized
                className={styles.aboutThumbImg}
              />
            </div>

            <h2 className={styles.aboutTitle}>{ARTICLE_PUBLISHER_INFO.title}</h2>
            <p className={styles.aboutDesc}>
              {ARTICLE_PUBLISHER_INFO.description}
            </p>
            <Link href={ARTICLE_PUBLISHER_INFO.ctaHref} className={styles.aboutLink}>
              {ARTICLE_PUBLISHER_INFO.ctaLabel} →
            </Link>
          </div>
        </Card>

        <Card variant="default" padding="sm">
          <div className={styles.shareBody}>
            <h2 className={styles.shareTitle}>Chia sẻ &amp; Tiện ích</h2>
            <p className={styles.srOnly}>Chia sẻ bài viết: {articleTitle}</p>

            <div className={styles.actionList}>
              <button
                type="button"
                onClick={handleCopyLink}
                className={styles.actionBtn}
              >
                {copied ? (
                  <Check size={16} aria-hidden="true" />
                ) : (
                  <Copy size={16} aria-hidden="true" />
                )}
                <span>
                  {copied ? "Đã sao chép liên kết" : "Sao chép liên kết"}
                </span>
              </button>

              <button
                type="button"
                onClick={handlePrint}
                className={styles.actionBtn}
              >
                <Printer size={16} aria-hidden="true" />
                <span>In bài viết</span>
              </button>

              <Link href="/" className={styles.actionLink}>
                <ArrowLeft size={16} aria-hidden="true" />
                <span>Quay lại Cổng thông tin</span>
              </Link>
            </div>
          </div>
        </Card>
      </div>
    </aside>
  );
}

