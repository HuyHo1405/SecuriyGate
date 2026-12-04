import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Badge } from "@repo/ui";
import type { ArticleDetail } from "../article-data";
import styles from "./RelatedArticles.module.css";

export interface RelatedArticlesProps {
  articles: ReadonlyArray<ArticleDetail>;
}

export function RelatedArticles({ articles }: RelatedArticlesProps) {
  if (articles.length === 0) return null;

  return (
    <section
      aria-labelledby="related-articles-heading"
      className={styles.section}
    >
      <div className={styles.head}>
        <h2 id="related-articles-heading" className={styles.heading}>
          Bài viết liên quan
        </h2>
        <Link href="/" className={styles.allLink}>
          <span>Về trang chủ</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <ul className={styles.grid}>
        {articles.map((article) => (
          <li key={article.slug} className={styles.gridItem}>
            <Link href={`/bai-viet/${article.slug}`} className={styles.cardLink}>
              <div className={styles.thumbFrame}>
                <Image
                  src={article.coverImage}
                  alt={article.coverAlt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1023px) 50vw, 380px"
                  unoptimized
                  className={styles.thumbImg}
                />
              </div>

              <div className={styles.cardBody}>
                <Badge variant="neutral" size="sm">
                  {article.category}
                </Badge>
                <h3 className={styles.cardTitle}>{article.title}</h3>
                <span className={styles.cardMeta}>
                  {article.publishedDate} • {article.readingTime}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

