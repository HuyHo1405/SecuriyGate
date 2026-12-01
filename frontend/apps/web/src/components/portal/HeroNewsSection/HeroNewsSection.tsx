import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { Badge } from "@repo/ui";
import type { PortalArticle } from "../portal-data";
import styles from "./HeroNewsSection.module.css";

export interface HeroNewsSectionProps {
  featured: PortalArticle;
  articles: ReadonlyArray<PortalArticle>;
  moreHref?: string;
}

export function HeroNewsSection({
  featured,
  articles,
  moreHref = "/#tin-moi-cap-nhat",
}: HeroNewsSectionProps) {
  return (
    <section
      id="giam-sat-cong"
      aria-labelledby="hero-news-heading"
      className={styles.card}
    >
      <div className={styles.cardHead}>
        <h2 id="hero-news-heading" className={styles.cardTitle}>
          Tin nổi bật
        </h2>
        <Link href={moreHref} className={styles.moreLink}>
          <span>Xem tất cả</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <article className={styles.featuredBlock}>
        <Link href={featured.href} className={styles.featuredVisual}>
          <Image
            src={featured.illustration}
            alt={featured.illustrationAlt}
            fill
            sizes="(max-width: 1023px) 100vw, 760px"
            priority
            unoptimized
            className={styles.featuredImage}
          />
        </Link>

        <div className={styles.featuredMeta}>
          <Badge variant="brand" size="sm">
            {featured.category}
          </Badge>
          <span className={styles.metaDate}>
            <Calendar size={13} aria-hidden="true" />
            <span>{featured.date}</span>
          </span>
        </div>

        <h3 className={styles.featuredTitle}>
          <Link href={featured.href} className={styles.featuredLink}>
            {featured.title}
          </Link>
        </h3>
        <p className={styles.featuredExcerpt}>{featured.excerpt}</p>
      </article>

      <div className={styles.articleList}>
        {articles.map((item) => (
          <article key={item.id} className={styles.articleItem}>
            <Link href={item.href} className={styles.articleThumb} aria-hidden="true" tabIndex={-1}>
              <Image
                src={item.illustration}
                alt={item.illustrationAlt}
                fill
                sizes="96px"
                unoptimized
                className={styles.articleThumbImg}
              />
            </Link>
            <div className={styles.articleBody}>
              <h3 className={styles.articleTitle}>
                <Link href={item.href} className={styles.articleLink}>
                  {item.title}
                </Link>
              </h3>
              <span className={styles.articleDate}>{item.date}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

