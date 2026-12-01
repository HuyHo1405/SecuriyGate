"use client";

import React, { useCallback, useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Bell,
  ChevronDown,
  ChevronRight,
  CloudSun,
  HelpCircle,
  Menu,
  Search,
  Star,
  X,
} from "lucide-react";
import { Badge, Text, cx } from "@repo/ui";
import { BrandLogo, BrandLogoText } from "@/components/brand";
import { ThemeToggle } from "@/components/theme";
import {
  HEADER_NAV_ITEMS,
  HEADER_NOTIFICATIONS,
  HEADER_TICKER_ITEMS,
  buildBreadcrumbsFromPathname,
  type BreadcrumbItem,
  type HeaderNavSection,
  type HeaderTickerItem,
} from "./header-nav-data";
import styles from "./SiteHeader.module.css";

const WEEKDAY_VI: Record<string, string> = {
  Sun: "Chủ Nhật",
  Mon: "Thứ Hai",
  Tue: "Thứ Ba",
  Wed: "Thứ Tư",
  Thu: "Thứ Năm",
  Fri: "Thứ Sáu",
  Sat: "Thứ Bảy",
};

function formatGmt7Clock(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Ho_Chi_Minh",
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const weekday = WEEKDAY_VI[map.weekday] ?? map.weekday;
  const hour = map.hour === "24" ? "00" : map.hour;
  return `${weekday}, ${map.day}/${map.month}/${map.year}, ${hour}:${map.minute}:${map.second} GMT+7`;
}

function LiveGmt7Clock() {
  const [clockText, setClockText] = useState("Đang đồng bộ giờ GMT+7");

  useEffect(() => {
    setClockText(formatGmt7Clock(new Date()));
    const timer = window.setInterval(() => {
      setClockText(formatGmt7Clock(new Date()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <time className={styles.clockText} suppressHydrationWarning>
      {clockText}
    </time>
  );
}

const HeaderTicker = React.memo(function HeaderTicker({
  items,
}: {
  items: ReadonlyArray<HeaderTickerItem>;
}) {
  return (
    <div
      className={styles.tickerViewport}
      data-testid="header-ticker"
      data-scroll-container="true"
    >
      <div className={styles.tickerTrack}>
        <div className={styles.tickerGroup}>
          {items.map((item) => (
            <Link key={item.id} href={item.href} className={styles.tickerItem}>
              <Star
                size={12}
                aria-hidden="true"
                className={styles.tickerStar}
              />
              <span>{item.title}</span>
            </Link>
          ))}
        </div>
        <div className={styles.tickerGroup} aria-hidden="true">
          {items.map((item) => (
            <Link
              key={`${item.id}-dup`}
              href={item.href}
              tabIndex={-1}
              className={styles.tickerItem}
            >
              <Star
                size={12}
                aria-hidden="true"
                className={styles.tickerStar}
              />
              <span>{item.title}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
});

export interface SiteHeaderProps {
  breadcrumbs?: ReadonlyArray<BreadcrumbItem>;
  tickerItems?: ReadonlyArray<HeaderTickerItem>;
  weatherLabel?: string;
  temperature?: string;
}

export function SiteHeader({
  breadcrumbs,
  tickerItems = HEADER_TICKER_ITEMS,
  weatherLabel = "Hà Nội",
  temperature = "24°C",
}: SiteHeaderProps = {}) {
  const pathname = usePathname() ?? "/";
  const isHomeMode = !breadcrumbs && pathname === "/";
  const resolvedBreadcrumbs =
    breadcrumbs ?? buildBreadcrumbsFromPathname(pathname);

  const megaPanelId = useId();
  const notifPopoverId = useId();

  const [activeNavId, setActiveNavId] = useState<string | null>(null);
  const [lastActiveNavId, setLastActiveNavId] = useState<string>(
    HEADER_NAV_ITEMS[0].id
  );
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpandedId, setMobileExpandedId] = useState<string | null>(null);
  const [mobileSearchQuery, setMobileSearchQuery] = useState("");
  const [isTopBarHidden, setIsTopBarHidden] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const headerShellRef = useRef<HTMLDivElement>(null);
  const notifAnchorRef = useRef<HTMLDivElement>(null);
  const notifBtnRef = useRef<HTMLButtonElement>(null);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const navTriggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const lastHoverOpenRef = useRef<{ id: string; at: number } | null>(null);
  const lastScrollYRef = useRef<number>(0);

  const clearTimers = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openMegaSection = useCallback(
    (id: string) => {
      clearTimers();
      setNotifOpen(false);
      setLastActiveNavId(id);
      setActiveNavId(id);
    },
    [clearTimers]
  );

  const closeMegaMenu = useCallback(() => {
    clearTimers();
    lastHoverOpenRef.current = null;
    setActiveNavId(null);
  }, [clearTimers]);

  const closeMobileDrawer = useCallback(() => {
    setMobileOpen(false);
    setMobileSearchQuery("");
  }, []);

  const scheduleOpen = useCallback(
    (id: string) => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      if (activeNavId !== null) {
        if (activeNavId !== id) {
          lastHoverOpenRef.current = { id, at: performance.now() };
          openMegaSection(id);
        }
        return;
      }
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
      openTimerRef.current = window.setTimeout(() => {
        lastHoverOpenRef.current = { id, at: performance.now() };
        openMegaSection(id);
      }, 80);
    },
    [activeNavId, openMegaSection]
  );

  const scheduleClose = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    closeTimerRef.current = window.setTimeout(() => {
      setActiveNavId(null);
    }, 180);
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  useEffect(() => {
    lastScrollYRef.current = window.scrollY;
    let rafId: number | null = null;

    const updateOnScroll = () => {
      rafId = null;
      const y = Math.max(0, window.scrollY);
      const delta = y - lastScrollYRef.current;

      setIsScrolled(y > 12);

      if (y <= 16) {
        setIsTopBarHidden(false);
        lastScrollYRef.current = y;
        return;
      }

      // Freeze hide/reveal transitions while an overlay is open to prevent cursor jump
      if (activeNavId !== null || notifOpen || mobileOpen) {
        lastScrollYRef.current = y;
        return;
      }

      if (delta >= 6 && y > 84) {
        setIsTopBarHidden(true);
        lastScrollYRef.current = y;
      } else if (delta <= -6) {
        setIsTopBarHidden(false);
        lastScrollYRef.current = y;
      }
    };

    const handleScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateOnScroll);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [activeNavId, mobileOpen, notifOpen]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (notifAnchorRef.current && !notifAnchorRef.current.contains(target)) {
        setNotifOpen(false);
      }
      if (headerShellRef.current && !headerShellRef.current.contains(target)) {
        setActiveNavId(null);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (notifOpen) {
        setNotifOpen(false);
        notifBtnRef.current?.focus();
        return;
      }
      if (activeNavId !== null) {
        const prevId = activeNavId;
        closeMegaMenu();
        navTriggerRefs.current[prevId]?.focus();
        return;
      }
      if (mobileOpen) {
        closeMobileDrawer();
        mobileToggleRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeNavId, closeMegaMenu, closeMobileDrawer, mobileOpen, notifOpen]);

  const handleDesktopTriggerKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const delta = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex =
      (index + delta + HEADER_NAV_ITEMS.length) % HEADER_NAV_ITEMS.length;
    const nextItem = HEADER_NAV_ITEMS[nextIndex];
    navTriggerRefs.current[nextItem.id]?.focus();
    if (activeNavId !== null) {
      openMegaSection(nextItem.id);
    }
  };

  const activeSection: HeaderNavSection =
    HEADER_NAV_ITEMS.find(
      (item) => item.id === (activeNavId ?? lastActiveNavId)
    ) ?? HEADER_NAV_ITEMS[0];

  const isMegaOpen = activeNavId !== null;
  const unreadCount = HEADER_NOTIFICATIONS.filter((item) => item.unread).length;
  const normalizedMobileQuery = mobileSearchQuery.trim().toLowerCase();
  const mobileSearchResults = normalizedMobileQuery
    ? HEADER_NAV_ITEMS.flatMap((section) =>
        section.groups
          .flatMap((group) => group.columns.flat())
          .filter(
            (link) =>
              link.label.toLowerCase().includes(normalizedMobileQuery) ||
              section.label.toLowerCase().includes(normalizedMobileQuery)
          )
          .map((link) => ({
            ...link,
            sectionLabel: section.label,
          }))
      )
    : [];

  return (
    <>
      <div
        className={cx(styles.backdrop, isMegaOpen && styles.backdropOpen)}
        aria-hidden="true"
        onClick={closeMegaMenu}
      />

      <div
        data-testid="mobile-nav-backdrop"
        className={cx(
          styles.mobileBackdrop,
          mobileOpen && styles.mobileBackdropOpen
        )}
        aria-hidden="true"
        onClick={closeMobileDrawer}
      />

      <aside
        id="mobile-navigation-drawer"
        data-testid="mobile-nav-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Menu điều hướng"
        aria-hidden={!mobileOpen}
        className={cx(
          styles.mobileDrawer,
          mobileOpen && styles.mobileDrawerOpen
        )}
      >
        <div className={styles.mobileDrawerTop}>
          <div className={styles.mobileAuthGroup}>
            <Link
              href="/#dang-nhap"
              className={styles.mobileLoginBtn}
              tabIndex={mobileOpen ? 0 : -1}
              onClick={closeMobileDrawer}
            >
              Đăng nhập
            </Link>
            <Link
              href="/#dang-ky"
              className={styles.mobileRegisterBtn}
              tabIndex={mobileOpen ? 0 : -1}
              onClick={closeMobileDrawer}
            >
              Đăng ký
            </Link>
          </div>

          <button
            type="button"
            data-testid="mobile-drawer-close"
            className={styles.mobileCloseBtn}
            aria-label="Đóng menu điều hướng"
            tabIndex={mobileOpen ? 0 : -1}
            onClick={() => {
              closeMobileDrawer();
              mobileToggleRef.current?.focus();
            }}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className={styles.mobileDrawerBody}>
          <div className={styles.mobileSearchBox}>
            <Search
              size={16}
              aria-hidden="true"
              className={styles.mobileSearchIcon}
            />
            <input
              type="search"
              value={mobileSearchQuery}
              onChange={(event) => setMobileSearchQuery(event.target.value)}
              placeholder="Nhập tìm kiếm..."
              aria-label="Tìm kiếm danh mục điều hướng"
              tabIndex={mobileOpen ? 0 : -1}
              className={styles.mobileSearchInput}
            />
            {mobileSearchQuery.trim().length > 0 ? (
              <button
                type="button"
                aria-label="Xóa từ khóa tìm kiếm"
                tabIndex={mobileOpen ? 0 : -1}
                onClick={() => setMobileSearchQuery("")}
                className={styles.mobileSearchClearBtn}
              >
                <X size={14} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {normalizedMobileQuery ? (
            mobileSearchResults.length > 0 ? (
              <ul className={styles.mobileSearchResults}>
                {mobileSearchResults.map((item, idx) => (
                  <li key={`${item.sectionLabel}-${item.label}-${idx}`}>
                    <Link
                      href={item.href}
                      className={styles.mobileSearchResultLink}
                      tabIndex={mobileOpen ? 0 : -1}
                      onClick={closeMobileDrawer}
                    >
                      <span className={styles.mobileSearchResultLabel}>
                        {item.label}
                      </span>
                      <span className={styles.mobileSearchResultSection}>
                        {item.sectionLabel}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.mobileSearchEmpty}>
                Không tìm thấy mục phù hợp
              </p>
            )
          ) : (
            <ul className={styles.mobileNavList}>
              {HEADER_NAV_ITEMS.map((section) => {
                const isSectionOpen = mobileExpandedId === section.id;
                const coreLinks = [
                  ...section.groups[0].columns[0].slice(0, 3),
                  ...section.groups[1].columns[0].slice(0, 3),
                ].filter(
                  (link, index, arr) =>
                    arr.findIndex((other) => other.label === link.label) ===
                    index
                );

                return (
                  <li key={section.id} className={styles.mobileNavItem}>
                    <button
                      type="button"
                      className={cx(
                        styles.mobileCategoryBtn,
                        isSectionOpen && styles.mobileCategoryBtnOpen
                      )}
                      aria-expanded={isSectionOpen}
                      tabIndex={mobileOpen ? 0 : -1}
                      onClick={() =>
                        setMobileExpandedId((prev) =>
                          prev === section.id ? null : section.id
                        )
                      }
                    >
                      <span>{section.label}</span>
                      <ChevronDown
                        size={15}
                        aria-hidden="true"
                        className={cx(
                          styles.mobileCategoryChevron,
                          isSectionOpen && styles.mobileCategoryChevronOpen
                        )}
                      />
                    </button>

                    {isSectionOpen ? (
                      <ul className={styles.mobileSubList}>
                        {coreLinks.map((link) => (
                          <li key={link.label}>
                            <Link
                              href={link.href}
                              className={styles.mobileSubLink}
                              tabIndex={mobileOpen ? 0 : -1}
                              onClick={closeMobileDrawer}
                            >
                              <span>{link.label}</span>
                              {link.badge ? (
                                <Badge variant="brand" size="sm">
                                  {link.badge}
                                </Badge>
                              ) : null}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}

          <div className={styles.mobileDrawerFooter}>
            <Link
              href="/#thong-bao"
              className={styles.mobileFooterLink}
              tabIndex={mobileOpen ? 0 : -1}
              onClick={closeMobileDrawer}
            >
              <Bell size={15} aria-hidden="true" />
              <span>Thông báo ({unreadCount})</span>
            </Link>
            <Link
              href="/#tai-lieu-van-hanh"
              className={styles.mobileFooterLink}
              tabIndex={mobileOpen ? 0 : -1}
              onClick={closeMobileDrawer}
            >
              <HelpCircle size={15} aria-hidden="true" />
              <span>Hỗ trợ</span>
            </Link>
          </div>
        </div>
      </aside>

      <div
        ref={headerShellRef}
        className={cx(
          styles.headerShell,
          isScrolled && styles.headerScrolled,
          isTopBarHidden && styles.headerTopHidden
        )}
      >
        {/* Row 1 (+ Mobile Drawer): smoothly glides away on scroll-down, reveals on scroll-up */}
        <header
          className={styles.topHeader}
          data-testid="site-header"
          onFocusCapture={() => setIsTopBarHidden(false)}
        >
        {/* Row 1: 12-Col Brand (Cols 1-3) + 3 Utility Slots (Col 9, Cols 10-11, Col 12) */}
        <div className={styles.topBar}>
          <div className={cx(styles.grid12, styles.topBarGrid)}>
            <div data-testid="header-brand-slot" className={styles.brandSlot}>
              <Link
                href="/"
                className={styles.brandLink}
                aria-label="Trang chủ Rural-Safe"
                onClick={closeMegaMenu}
              >
                <span
                  data-testid="header-brand-desktop"
                  className={styles.brandDesktop}
                >
                  <BrandLogoText height={42} priority />
                </span>
                <span
                  data-testid="header-brand-mobile"
                  className={styles.brandMobile}
                >
                  <BrandLogo size={44} alt="" />
                </span>
              </Link>
            </div>

            {/* Col 9 (1 col): Notifications + Theme icon controls */}
            <div data-testid="header-slot-col9" className={styles.slotCol9}>
              <div ref={notifAnchorRef} className={styles.notifAnchor}>
                <button
                  ref={notifBtnRef}
                  type="button"
                  data-testid="header-notif-trigger"
                  className={cx(
                    styles.slotIconBtn,
                    notifOpen && styles.slotIconBtnActive
                  )}
                  aria-label={`Thông báo, ${unreadCount} chưa đọc`}
                  aria-expanded={notifOpen}
                  aria-controls={notifPopoverId}
                  title={`Thông báo, ${unreadCount} chưa đọc`}
                  onClick={() => {
                    closeMegaMenu();
                    setNotifOpen((prev) => !prev);
                  }}
                >
                  <Bell size={16} aria-hidden="true" />
                  {unreadCount > 0 && (
                    <span className={styles.notifBadgeCorner} aria-hidden="true">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {notifOpen && (
                  <div
                    id={notifPopoverId}
                    data-testid="header-notif-popover"
                    role="region"
                    aria-label="Thông báo vận hành gần đây"
                    className={styles.notifPopover}
                  >
                    <div className={styles.notifHeader}>
                      <Text variant="label-base" tone="primary">
                        Thông báo chốt trực
                      </Text>
                      <Badge variant="brand" size="sm">
                        {unreadCount} mới
                      </Badge>
                    </div>

                    <ul className={styles.notifList}>
                      {HEADER_NOTIFICATIONS.map((notif) => (
                        <li key={notif.id}>
                          <Link
                            href={notif.href}
                            className={styles.notifItemLink}
                            onClick={() => setNotifOpen(false)}
                          >
                            <div className={styles.notifItemMeta}>
                              <Badge variant={notif.variant} size="sm">
                                {notif.category}
                              </Badge>
                              <Text variant="label-caption" tone="muted">
                                {notif.time}
                              </Text>
                            </div>
                            <Text variant="body-sm" tone="primary">
                              {notif.title}
                            </Text>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <ThemeToggle iconOnly className={styles.slotIconBtn} />
            </div>

            {/* Cols 10-11 (2 cols): Support + Login */}
            <div data-testid="header-slot-col10-11" className={styles.slotCol1011}>
              <Link
                href="/#tai-lieu-van-hanh"
                className={styles.slotSecondaryBtn}
                onClick={closeMegaMenu}
              >
                <HelpCircle size={14} aria-hidden="true" />
                <span>Hỗ trợ</span>
              </Link>
              <Link
                href="/#dang-nhap"
                className={styles.slotSecondaryBtn}
                onClick={closeMegaMenu}
              >
                <span>Đăng nhập</span>
              </Link>
            </div>

            {/* Col 12 (1 col): Primary CTA Register */}
            <div data-testid="header-slot-col12" className={styles.slotCol12}>
              <Link
                href="/#dang-ky"
                className={styles.slotPrimaryBtn}
                onClick={closeMegaMenu}
              >
                Đăng ký
              </Link>
            </div>

            {/* Mobile / Tablet compact controls (< 1024px) */}
            <div className={styles.mobileControls}>
              <ThemeToggle
                iconOnly
                className={cx(styles.slotIconBtn, styles.mobileThemeBtn)}
              />
              <button
                ref={mobileToggleRef}
                type="button"
                data-testid="mobile-menu-toggle"
                className={styles.mobileMenuBtn}
                aria-expanded={mobileOpen}
                aria-controls="mobile-navigation-drawer"
                aria-label={
                  mobileOpen ? "Đóng menu điều hướng" : "Mở menu điều hướng"
                }
                onClick={() => setMobileOpen((prev) => !prev)}
              >
                {mobileOpen ? (
                  <X size={18} aria-hidden="true" />
                ) : (
                  <Menu size={18} aria-hidden="true" />
                )}
                <span>Menu</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Row 2 & Row 3: Sticky Navigation Strip + Mega-Menu on Desktop >= 1024px */}
      <div
        data-testid="sticky-nav-region"
        className={styles.stickyNavRegion}
        onMouseLeave={scheduleClose}
      >
        <nav
          className={styles.navBar}
          aria-label="Điều hướng chính hệ thống Rural-Safe"
        >
          <div className={cx(styles.grid12, styles.navGrid)}>
            {HEADER_NAV_ITEMS.map((item, idx) => {
              const isSelected = activeNavId === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    navTriggerRefs.current[item.id] = el;
                  }}
                  type="button"
                  data-testid={`header-nav-trigger-${item.id}`}
                  className={cx(
                    styles.navTrigger,
                    isSelected && styles.navTriggerActive
                  )}
                  aria-expanded={isSelected}
                  aria-controls={megaPanelId}
                  onMouseEnter={() => scheduleOpen(item.id)}
                  onClick={() => {
                    const recentHover =
                      lastHoverOpenRef.current?.id === item.id &&
                      performance.now() - lastHoverOpenRef.current.at < 450;
                    if (isSelected && !recentHover) {
                      closeMegaMenu();
                    } else {
                      lastHoverOpenRef.current = null;
                      openMegaSection(item.id);
                    }
                  }}
                  onKeyDown={(e) => handleDesktopTriggerKeyDown(e, idx)}
                >
                  <span className={styles.navTriggerLabel}>{item.label}</span>
                  <ChevronDown
                    size={15}
                    strokeWidth={2.25}
                    aria-hidden="true"
                    className={styles.navChevron}
                  />
                </button>
              );
            })}
          </div>
        </nav>

        {/* Row 3: Full-Width Curtain Mega-Menu Panel */}
        <div
          id={megaPanelId}
          data-testid="mega-menu-panel"
          role="region"
          aria-label={`Danh mục ${activeSection.label}`}
          aria-hidden={!isMegaOpen}
          className={cx(
            styles.megaPanelShell,
            isMegaOpen && styles.megaPanelShellOpen
          )}
          onMouseEnter={clearTimers}
        >
          <div className={styles.megaPanelClip}>
            <div
              key={activeSection.id}
              className={cx(styles.grid12, styles.megaOuterGrid)}
            >
              <div
                data-testid="mega-content-cluster"
                className={styles.megaCluster}
              >
                {activeSection.groups.map((group, groupIdx) => (
                  <section
                    key={group.id}
                    data-testid={`mega-group-${groupIdx}`}
                    aria-labelledby={`mega-group-${group.id}`}
                    className={styles.megaGroup}
                  >
                    <div className={styles.megaGroupHeader}>
                      <Text
                        id={`mega-group-${group.id}`}
                        as="h2"
                        variant="label-base"
                        tone="primary"
                      >
                        {group.title}
                      </Text>
                    </div>

                    <div className={styles.megaColumns}>
                      {group.columns.map((colLinks, colIdx) => (
                        <ul key={colIdx} className={styles.megaLinkList}>
                          {colLinks.map((link) => (
                            <li key={link.label}>
                              <Link
                                href={link.href}
                                className={styles.megaLink}
                                tabIndex={isMegaOpen ? 0 : -1}
                                onClick={closeMegaMenu}
                              >
                                <span className={styles.megaLinkText}>
                                  {link.label}
                                </span>
                                {link.badge ? (
                                  <span className={styles.megaLinkBadge}>
                                    <Badge variant="brand" size="sm">
                                      {link.badge}
                                    </Badge>
                                  </span>
                                ) : (
                                  <ArrowRight
                                    size={12}
                                    aria-hidden="true"
                                    className={styles.megaLinkArrow}
                                  />
                                )}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      ))}
                    </div>
                  </section>
                ))}

                {/* Columns 9-12 inside cluster: Compact Landscape Featured Card */}
                <aside
                  data-testid="mega-featured-card"
                  className={styles.megaFeatured}
                >
                  <div className={styles.megaFeaturedVisual}>
                    <Image
                      src={activeSection.featured.illustration}
                      alt={activeSection.featured.illustrationAlt}
                      width={96}
                      height={96}
                      loading="eager"
                      unoptimized
                      className={styles.megaFeaturedImage}
                    />
                  </div>

                  <div className={styles.megaFeaturedBody}>
                    <div className={styles.megaFeaturedCopy}>
                      <Badge
                        variant={activeSection.featured.eyebrowVariant}
                        size="sm"
                      >
                        {activeSection.featured.eyebrow}
                      </Badge>
                      <h3 className={styles.megaFeaturedTitle}>
                        {activeSection.featured.title}
                      </h3>
                      <p className={styles.megaFeaturedDesc}>
                        {activeSection.featured.description}
                      </p>
                    </div>

                    <Link
                      href={activeSection.featured.ctaHref}
                      className={styles.megaFeaturedCta}
                      tabIndex={isMegaOpen ? 0 : -1}
                      onClick={closeMegaMenu}
                    >
                      <span>{activeSection.featured.ctaLabel}</span>
                      <ArrowRight size={13} aria-hidden="true" />
                    </Link>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>

      {/* Sub-bar: Home Info + Scrolling Ticker on "/", Breadcrumb on sub-routes */}
      <div className={styles.subBar}>
        <div className={styles.grid12}>
          {isHomeMode ? (
            <div className={styles.infoBar} data-testid="header-info-bar">
              <div
                className={styles.generalInfo}
                data-testid="header-general-info"
              >
                <CloudSun
                  size={16}
                  aria-hidden="true"
                  className={styles.weatherIcon}
                />
                <span className={styles.weatherLocation}>{weatherLabel}</span>
                <span className={styles.weatherTemp}>{temperature}</span>
                <span className={styles.infoDivider} aria-hidden="true" />
                <LiveGmt7Clock />
              </div>

              <span className={styles.accentDivider} aria-hidden="true" />

              <HeaderTicker items={tickerItems} />
            </div>
          ) : (
            <nav
              aria-label="Đường dẫn trang"
              className={styles.breadcrumbBar}
              data-testid="header-breadcrumb-bar"
            >
              <ol className={styles.breadcrumbList}>
                {resolvedBreadcrumbs.map((crumb, index) => {
                  const isLast = index === resolvedBreadcrumbs.length - 1;
                  return (
                    <li
                      key={`${crumb.label}-${index}`}
                      className={styles.breadcrumbItem}
                    >
                      {!isLast && crumb.href ? (
                        <>
                          <Link
                            href={crumb.href}
                            className={styles.breadcrumbLink}
                          >
                            {crumb.label}
                          </Link>
                          <ChevronRight
                            size={14}
                            aria-hidden="true"
                            className={styles.breadcrumbSeparator}
                          />
                        </>
                      ) : (
                        <span
                          aria-current={isLast ? "page" : undefined}
                          className={styles.breadcrumbCurrent}
                        >
                          {crumb.label}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>
          )}
        </div>
      </div>
    </>
  );
}
