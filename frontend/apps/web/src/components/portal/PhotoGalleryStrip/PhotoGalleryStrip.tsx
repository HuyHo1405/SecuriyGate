import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PortalPhotoItem } from "../portal-data";
import styles from "./PhotoGalleryStrip.module.css";

export interface PhotoGalleryStripProps {
  photos: ReadonlyArray<PortalPhotoItem>;
  moreHref?: string;
}

export function PhotoGalleryStrip({
  photos,
  moreHref = "/#anh-hoat-dong",
}: PhotoGalleryStripProps) {
  return (
    <section
      id="anh-hoat-dong"
      aria-labelledby="photo-gallery-heading"
      className={styles.card}
    >
      <div className={styles.cardHead}>
        <h2 id="photo-gallery-heading" className={styles.cardTitle}>
          Ảnh hoạt động
        </h2>
        <Link href={moreHref} className={styles.moreLink}>
          <span>Xem tất cả</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <div className={styles.strip} data-scroll-container="true">
        {photos.map((photo) => (
          <Link key={photo.id} href={photo.href} className={styles.photoItem}>
            <span className={styles.thumbStage}>
              <Image
                src={photo.illustration}
                alt={photo.illustrationAlt}
                fill
                sizes="156px"
                unoptimized
                className={styles.thumbImage}
              />
            </span>
            <h3 className={styles.caption}>{photo.caption}</h3>
            <span className={styles.date}>{photo.date}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

