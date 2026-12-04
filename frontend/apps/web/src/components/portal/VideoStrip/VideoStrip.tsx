import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import type { PortalVideoItem } from "../portal-data";
import styles from "./VideoStrip.module.css";

export interface VideoStripProps {
  videos: ReadonlyArray<PortalVideoItem>;
  moreHref?: string;
}

export function VideoStrip({
  videos,
  moreHref = "/#video-hoat-dong",
}: VideoStripProps) {
  return (
    <section
      id="video-hoat-dong"
      aria-labelledby="video-strip-heading"
      className={styles.card}
    >
      <div className={styles.cardHead}>
        <h2 id="video-strip-heading" className={styles.cardTitle}>
          Video
        </h2>
        <Link href={moreHref} className={styles.moreLink}>
          <span>Xem tất cả</span>
          <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <div className={styles.strip} data-scroll-container="true">
        {videos.map((video) => (
          <Link key={video.id} href={video.href} className={styles.videoCard}>
            <span className={styles.thumbStage}>
              <Image
                src={video.illustration}
                alt={video.illustrationAlt}
                fill
                sizes="184px"
                unoptimized
                className={styles.thumbImage}
              />
              <span className={styles.playBadge} aria-hidden="true">
                <Play size={14} />
              </span>
              <span className={styles.durationPill}>{video.duration}</span>
            </span>
            <span className={styles.videoDate}>{video.date}</span>
            <h3 className={styles.videoTitle}>{video.title}</h3>
          </Link>
        ))}
      </div>
    </section>
  );
}

