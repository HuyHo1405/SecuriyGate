import React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/navigation";
import {
  ArticleContent,
  ArticleHead,
  ArticleShareRail,
  ArticleToc,
  PORTAL_ARTICLES,
  RelatedArticles,
  getArticleBySlug,
  getRelatedArticles,
  type ArticleTocItem,
} from "@/components/article";
import styles from "./ArticlePage.module.css";

interface ArticlePageProps {
  params: {
    slug: string;
  };
}

export function generateStaticParams() {
  return PORTAL_ARTICLES.map((article) => ({
    slug: article.slug,
  }));
}

export function generateMetadata({ params }: ArticlePageProps): Metadata {
  const article = getArticleBySlug(params.slug);
  if (!article) {
    return {
      title: "Không tìm thấy bài viết | Rural-Safe",
    };
  }

  return {
    title: `${article.title} | Rural-Safe`,
    description: article.description,
  };
}

export default function ArticlePage({ params }: ArticlePageProps) {
  const article = getArticleBySlug(params.slug);
  if (!article) {
    notFound();
  }

  const tocItems: ArticleTocItem[] = [
    ...article.sections.map((section) => ({
      id: section.id,
      label: section.heading,
    })),
    ...(article.faqs.length > 0
      ? [{ id: "cau-hoi-thuong-gap", label: "Câu hỏi thường gặp" }]
      : []),
  ];

  const relatedArticles = getRelatedArticles(article.slug, 3);

  return (
    <div className="portal-shell">
      <SiteHeader
        breadcrumbs={[
          { label: "Trang chủ", href: "/" },
          { label: article.category, href: "/#giam-sat-cong" },
          { label: article.shortTitle },
        ]}
      />

      <main className={styles.main}>
        <div className={styles.container}>
          <article className={styles.articleShell}>
            <ArticleHead article={article} />

            <div className={styles.readingGrid}>
              <ArticleToc items={tocItems} />
              <ArticleContent sections={article.sections} faqs={article.faqs} />
              <ArticleShareRail articleTitle={article.title} />
            </div>
          </article>

          <RelatedArticles articles={relatedArticles} />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

