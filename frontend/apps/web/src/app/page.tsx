import React from "react";
import { SiteFooter, SiteHeader } from "@/components/navigation";
import {
  CategoryTileGrid,
  HeroNewsSection,
  LinkBankTabs,
  PORTAL_BANNER_SLIDES,
  PORTAL_CATEGORY_TILES,
  PORTAL_FEATURED_ARTICLE,
  PORTAL_LATEST_NEWS,
  PORTAL_LINK_BANK_TABS,
  PORTAL_NEW_DOCUMENTS,
  PORTAL_NOTICES,
  PORTAL_PHOTOS,
  PORTAL_SECONDARY_ARTICLES,
  PORTAL_TTHC_BANNERS,
  PORTAL_TTHC_LIST,
  PORTAL_VIDEOS,
  PORTAL_WORK_SCHEDULE,
  PhotoGalleryStrip,
  PortalBannerSlider,
  SidebarListWidget,
  SidebarTabbedWidget,
  TTHCBannerLinks,
  VideoStrip,
} from "@/components/portal";
import styles from "./HomePage.module.css";

export default function HomePage() {
  return (
    <div className="portal-shell">
      <SiteHeader />

      <main className={styles.main}>
        <h1 id="home-hero-title" className={styles.srOnly}>
          Cổng thông tin Xã &amp; Điều phối Chốt An ninh Rural-Safe
        </h1>

        <div className={styles.bentoGrid}>
          <div className={styles.slotBanner}>
            <PortalBannerSlider slides={PORTAL_BANNER_SLIDES} />
          </div>

          <div className={styles.slotHeroNews}>
            <HeroNewsSection
              featured={PORTAL_FEATURED_ARTICLE}
              articles={PORTAL_SECONDARY_ARTICLES}
            />
          </div>

          <aside
            aria-label="Tin mới cập nhật"
            className={styles.slotLatestNews}
          >
            <SidebarListWidget
              id="tin-moi-cap-nhat"
              title="Tin mới cập nhật"
              variant="simpleList"
              items={PORTAL_LATEST_NEWS}
              moreHref="/#giam-sat-cong"
            />
          </aside>

          <aside
            aria-label="Thông báo - Thư mời"
            className={styles.slotNotices}
          >
            <SidebarListWidget
              id="thong-bao-thu-moi"
              title="Thông báo - Thư mời"
              variant="textOnly"
              items={PORTAL_NOTICES}
              pageSize={3}
            />
          </aside>

          <div className={styles.slotCategories}>
            <CategoryTileGrid tiles={PORTAL_CATEGORY_TILES} />
          </div>

          <div className={styles.slotPhotos}>
            <PhotoGalleryStrip photos={PORTAL_PHOTOS} />
          </div>

          <aside
            aria-label="Thủ tục hành chính"
            className={styles.slotTthc}
          >
            <TTHCBannerLinks
              title="Thủ tục hành chính"
              moreHref="/#danh-muc-niem-yet-tthc"
              items={PORTAL_TTHC_BANNERS}
              listings={PORTAL_TTHC_LIST.slice(0, 2)}
            />
          </aside>

          <div className={styles.slotVideos}>
            <VideoStrip videos={PORTAL_VIDEOS} />
          </div>

          <aside
            aria-label="Lịch công tác và văn bản mới"
            className={styles.slotScheduleDocs}
          >
            <SidebarTabbedWidget
              id="lich-cong-tac"
              heading="Lịch công tác & Văn bản"
              scheduleItems={PORTAL_WORK_SCHEDULE}
              schedulePageSize={3}
              documentItems={PORTAL_NEW_DOCUMENTS}
            />
          </aside>

          <div className={styles.slotLinkBank}>
            <LinkBankTabs tabs={PORTAL_LINK_BANK_TABS} />
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
