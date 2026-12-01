import React from "react";
import Image from "next/image";
import { Calendar, Clock, User } from "lucide-react";
import { Badge } from "@repo/ui";
import type { ArticleDetail } from "../article-data";
import styles from "./ArticleHead.module.css";

export interface ArticleHeadProps {
  article: ArticleDetail;
}

export function ArticleHead({ article }: ArticleHeadProps) {
  return (
    <header className={styles.header}>
      <div className={styles.headerCopy}>
        <Badge variant="brand" size="sm">
          {article.category}
        </Badge>

        <h1 className={styles.title}>{article.title}</h1>

        <p className={styles.description}>{article.description}</p>

        <div className={styles.metaRow}>
          <span className={styles.metaItem}>
            <User size={14} aria-hidden="true" />
            <span>
              {article.authorName} · {article.authorRole}
            </span>
          </span>
          <span className={styles.metaDot} aria-hidden="true">
            •
          </span>
          <span className={styles.metaItem}>
            <Calendar size={14} aria-hidden="true" />
            <time dateTime={article.publishedIso}>
              Đăng ngày {article.publishedDate}
            </time>
          </span>
          <span className={styles.metaDot} aria-hidden="true">
            •
          </span>
          <span className={styles.metaItem}>
            <Clock size={14} aria-hidden="true" />
            <span>{article.readingTime}</span>
          </span>
        </div>
      </div>

      <figure className={styles.heroFigure}>
        <div className={styles.heroFrame}>
          <Image
            src={article.coverImage}
            alt={article.coverAlt}
            fill
            sizes="(max-width: 1200px) 100vw, 1200px"
            priority
            unoptimized
            className={styles.heroImage}
          />
        </div>
        <figcaption className={styles.heroCaption}>
          {article.coverCaption}
        </figcaption>
      </figure>
    </header>
  );
}

