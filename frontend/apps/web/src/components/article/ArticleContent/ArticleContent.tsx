"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronDown, Expand, X } from "lucide-react";
import { Card } from "@repo/ui";
import type {
  ArticleBlock,
  ArticleFaqItem,
  ArticleSection,
} from "../article-data";
import styles from "./ArticleContent.module.css";

export interface ArticleContentProps {
  sections: ReadonlyArray<ArticleSection>;
  faqs?: ReadonlyArray<ArticleFaqItem>;
}

interface ZoomedImageState {
  src: string;
  alt: string;
  caption: string;
}

export function ArticleContent({
  sections,
  faqs = [],
}: ArticleContentProps) {
  const [zoomedImage, setZoomedImage] = useState<ZoomedImageState | null>(null);

  useEffect(() => {
    if (!zoomedImage) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setZoomedImage(null);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [zoomedImage]);

  const renderBlock = (block: ArticleBlock, index: number) => {
    switch (block.type) {
      case "paragraph":
        return (
          <p key={index} className={styles.paragraph}>
            {block.text}
          </p>
        );
      case "subheading":
        return (
          <h3 key={index} className={styles.subheading}>
            {block.text}
          </h3>
        );
      case "list":
        if (block.ordered) {
          return (
            <ol key={index} className={styles.orderedList}>
              {block.items.map((item, itemIdx) => (
                <li key={itemIdx} className={styles.listItem}>
                  {item}
                </li>
              ))}
            </ol>
          );
        }
        return (
          <ul key={index} className={styles.unorderedList}>
            {block.items.map((item, itemIdx) => (
              <li key={itemIdx} className={styles.listItem}>
                {item}
              </li>
            ))}
          </ul>
        );
      case "quote":
        return (
          <blockquote key={index} className={styles.quote}>
            <p className={styles.quoteText}>{block.text}</p>
            <footer className={styles.quoteAttribution}>
              — {block.attribution}
            </footer>
          </blockquote>
        );
      case "callout":
        return (
          <div key={index} className={styles.calloutWrap}>
            <Card variant="subtle" accent="left-primary" padding="md">
              <div className={styles.calloutContent}>
                <p className={styles.calloutTitle}>{block.title}</p>
                <p className={styles.calloutBody}>{block.body}</p>
                {block.metrics && block.metrics.length > 0 ? (
                  <div className={styles.metricsGrid}>
                    {block.metrics.map((metric) => (
                      <div key={metric.label} className={styles.metricItem}>
                        <span className={styles.metricValue}>
                          {metric.value}
                        </span>
                        <span className={styles.metricLabel}>
                          {metric.label}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </Card>
          </div>
        );
      case "image":
        return (
          <figure key={index} className={styles.figure}>
            <button
              type="button"
              className={styles.figureButton}
              aria-label={`Phóng to ảnh: ${block.caption}`}
              onClick={() =>
                setZoomedImage({
                  src: block.src,
                  alt: block.alt,
                  caption: block.caption,
                })
              }
            >
              <span className={styles.figureFrame}>
                <Image
                  src={block.src}
                  alt={block.alt}
                  fill
                  sizes="(max-width: 1023px) 100vw, 660px"
                  unoptimized
                  className={styles.figureImg}
                />
              </span>
              <span className={styles.zoomHint} aria-hidden="true">
                <Expand size={14} />
              </span>
            </button>
            <figcaption className={styles.figcaption}>
              {block.caption}
            </figcaption>
          </figure>
        );
    }
  };

  return (
    <div className={styles.proseColumn}>
      {sections.map((section) => (
        <section
          key={section.id}
          aria-labelledby={section.id}
          className={styles.sectionBlock}
        >
          <h2 id={section.id} className={styles.sectionHeading}>
            {section.heading}
          </h2>
          <div className={styles.blocksStack}>
            {section.blocks.map((block, index) => renderBlock(block, index))}
          </div>
        </section>
      ))}

      {faqs.length > 0 ? (
        <section
          aria-labelledby="cau-hoi-thuong-gap"
          className={styles.sectionBlock}
        >
          <h2 id="cau-hoi-thuong-gap" className={styles.sectionHeading}>
            Câu hỏi thường gặp
          </h2>
          <div className={styles.faqList}>
            {faqs.map((faq, index) => (
              <details key={index} className={styles.faqItem}>
                <summary className={styles.faqSummary}>
                  <span className={styles.faqQuestion}>{faq.question}</span>
                  <ChevronDown
                    size={16}
                    aria-hidden="true"
                    className={styles.faqChevron}
                  />
                </summary>
                <p className={styles.faqAnswer}>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      {zoomedImage ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={zoomedImage.alt}
          className={styles.modalRoot}
        >
          <div
            className={styles.modalBackdrop}
            aria-hidden="true"
            onClick={() => setZoomedImage(null)}
          />
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <p className={styles.modalCaption}>{zoomedImage.caption}</p>
              <button
                type="button"
                aria-label="Đóng ảnh phóng to"
                onClick={() => setZoomedImage(null)}
                className={styles.modalCloseBtn}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className={styles.modalImageFrame}>
              <Image
                src={zoomedImage.src}
                alt={zoomedImage.alt}
                fill
                sizes="90vw"
                unoptimized
                className={styles.modalImage}
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

