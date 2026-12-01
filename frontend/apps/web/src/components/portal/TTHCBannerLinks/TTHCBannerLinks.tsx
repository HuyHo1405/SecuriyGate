import React, { useId } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ClipboardList, FileCheck2, MessageSquareText } from "lucide-react";
import type {
  SidebarWidgetItem,
  TTHCBannerIconKey,
  TTHCBannerItem,
} from "../portal-data";
import styles from "./TTHCBannerLinks.module.css";

export interface TTHCBannerLinksProps {
  items: ReadonlyArray<TTHCBannerItem>;
  title?: string;
  moreHref?: string;
  listings?: ReadonlyArray<SidebarWidgetItem>;
}

function renderBannerIcon(iconKey: TTHCBannerIconKey) {
  switch (iconKey) {
    case "list":
      return <ClipboardList size={18} aria-hidden="true" />;
    case "decision":
      return <FileCheck2 size={18} aria-hidden="true" />;
    case "feedback":
      return <MessageSquareText size={18} aria-hidden="true" />;
  }
}

export function TTHCBannerLinks({
  items,
  title = "Thủ tục hành chính",
  moreHref,
  listings,
}: TTHCBannerLinksProps) {
  const headingId = useId();

  return (
    <section
      id="tthc-tien-ich"
      aria-labelledby={headingId}
      className={styles.card}
    >
      <div className={styles.cardHead}>
        <h2 id={headingId} className={styles.cardTitle}>
          {title}
        </h2>
        {moreHref ? (
          <Link href={moreHref} className={styles.moreLink}>
            <span>Xem tiếp</span>
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        ) : null}
      </div>

      <div className={styles.bannerLinks}>
        {items.map((item) => (
          <Link key={item.id} href={item.href} className={styles.bannerTile}>
            <span className={styles.iconWrap}>{renderBannerIcon(item.iconKey)}</span>
            <span className={styles.label}>{item.label}</span>
          </Link>
        ))}
      </div>

      {listings && listings.length > 0 ? (
        <div id="danh-muc-niem-yet-tthc" className={styles.listingsBlock}>
          {listings.map((item) => (
            <Link key={item.id} href={item.href} className={styles.listingRow}>
              <span className={styles.miniThumbStage} aria-hidden="true">
                {item.thumbnail ? (
                  <Image
                    src={item.thumbnail}
                    alt=""
                    fill
                    sizes="44px"
                    unoptimized
                    className={styles.miniThumb}
                  />
                ) : null}
              </span>
              <span className={styles.listingTitle}>{item.title}</span>
            </Link>
          ))}
        </div>
      ) : null}
    </section>
  );
}
