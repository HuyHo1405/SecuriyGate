import { expect, test, type Page } from "@playwright/test";

interface RouteTarget {
  path: string;
  name: string;
  allowHttp404?: boolean;
}

/**
 * Add every new application route here to cover responsive overflow,
 * theme consistency, broken images, and console errors across viewports.
 */
const ROUTES: ReadonlyArray<RouteTarget> = [
  { path: "/", name: "home" },
  {
    path: "/bai-viet/giam-sat-cong-chot-dong-xuyen-quet-qr",
    name: "article-detail",
  },
  { path: "/dev/components", name: "dev-components" },
  { path: "/dev/tokens", name: "dev-tokens" },
  { path: "/khong-ton-tai", name: "not-found", allowHttp404: true },
];

const VIEWPORTS: ReadonlyArray<{ name: string; width: number; height: number }> = [
  { name: "mobile", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
];

const THEMES = ["light", "dark"] as const;
type Theme = (typeof THEMES)[number];

interface LayoutAuditResult {
  scrollWidth: number;
  innerWidth: number;
  dataTheme: string | undefined;
  overflowingElements: Array<{
    tag: string;
    text: string;
    left: number;
    right: number;
    innerWidth: number;
  }>;
  brokenImages: string[];
}

async function waitForPageReady(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;

    const pendingImages = Array.from(document.images).filter(
      (img) => !img.complete && img.loading !== "lazy"
    );
    await Promise.all(
      pendingImages.map(
        (img) =>
          new Promise<void>((resolve) => {
            const timer = window.setTimeout(resolve, 5000);
            const done = () => {
              window.clearTimeout(timer);
              resolve();
            };
            img.addEventListener("load", done, { once: true });
            img.addEventListener("error", done, { once: true });
          })
      )
    );
  });
}

async function auditLayoutInvariants(page: Page): Promise<LayoutAuditResult> {
  return page.evaluate(async () => {
    const innerWidth = window.innerWidth;
    const scrollWidth = document.documentElement.scrollWidth;
    const dataTheme = document.documentElement.dataset.theme;

    const isInsideHorizontalScrollContainer = (el: Element): boolean => {
      let current: Element | null = el.parentElement;
      while (current && current !== document.body && current !== document.documentElement) {
        if (current.getAttribute("data-scroll-container") === "true") {
          return true;
        }
        const overflowX = window.getComputedStyle(current).overflowX;
        if (overflowX === "auto" || overflowX === "scroll") {
          return true;
        }
        current = current.parentElement;
      }
      return false;
    };

    const isVisible = (el: Element): boolean => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return false;
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") return false;
      return true;
    };

    const overflowingElements: LayoutAuditResult["overflowingElements"] = [];
    const interactiveAndHeadings = document.querySelectorAll(
      "button, a, input, select, h1, h2, h3"
    );

    for (const el of Array.from(interactiveAndHeadings)) {
      if (!isVisible(el)) continue;
      if (isInsideHorizontalScrollContainer(el)) continue;

      const rect = el.getBoundingClientRect();
      if (rect.left < -1 || rect.right > innerWidth + 1) {
        overflowingElements.push({
          tag: el.tagName.toLowerCase(),
          text: (el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 60),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          innerWidth,
        });
      }
    }

    const brokenImages: string[] = [];
    for (const img of Array.from(document.querySelectorAll("img"))) {
      if (!isVisible(img)) continue;
      if (img.complete) {
        if (img.naturalWidth === 0) {
          brokenImages.push(img.getAttribute("src") || "(inline/unknown)");
        }
        continue;
      }

      if (img.loading === "lazy") {
        const targetSrc = img.currentSrc || img.src;
        try {
          const response = await fetch(targetSrc);
          if (!response.ok) {
            brokenImages.push(img.getAttribute("src") || targetSrc);
          }
        } catch {
          brokenImages.push(img.getAttribute("src") || targetSrc);
        }
      } else {
        brokenImages.push(img.getAttribute("src") || "(inline/unknown)");
      }
    }

    return {
      scrollWidth,
      innerWidth,
      dataTheme,
      overflowingElements,
      brokenImages,
    };
  });
}

async function prepareTheme(page: Page, theme: Theme) {
  await page.addInitScript((targetTheme) => {
    try {
      window.localStorage.setItem("rural-safe-theme", targetTheme);
    } catch {
      // Ignore storage access errors in restricted modes
    }
  }, theme);
}

for (const route of ROUTES) {
  for (const viewport of VIEWPORTS) {
    for (const theme of THEMES) {
      test(`${route.name} @ ${viewport.name} (${viewport.width}x${viewport.height}) [${theme}]`, async ({
        page,
      }) => {
        const pageErrors: string[] = [];
        const consoleErrors: string[] = [];

        page.on("pageerror", (err) => {
          pageErrors.push(err.message);
        });
        page.on("console", (msg) => {
          if (msg.type() !== "error") return;
          const text = msg.text();
          if (route.allowHttp404 && /404|status of 404/i.test(text)) return;
          consoleErrors.push(text);
        });

        await page.setViewportSize({
          width: viewport.width,
          height: viewport.height,
        });
        await prepareTheme(page, theme);

        await page.goto(route.path, { waitUntil: "load" });
        await waitForPageReady(page);

        const audit = await auditLayoutInvariants(page);

        expect(pageErrors, `Uncaught page errors on ${route.path}`).toEqual([]);
        expect(consoleErrors, `Console errors on ${route.path}`).toEqual([]);
        expect(audit.dataTheme).toBe(theme);
        expect(
          audit.scrollWidth,
          `Horizontal overflow detected: scrollWidth=${audit.scrollWidth}, innerWidth=${audit.innerWidth}`
        ).toBeLessThanOrEqual(audit.innerWidth + 1);
        expect(
          audit.overflowingElements,
          `Elements overflowed viewport on ${route.path}`
        ).toEqual([]);
        expect(
          audit.brokenImages,
          `Broken images detected on ${route.path}`
        ).toEqual([]);
      });
    }
  }
}

for (const viewport of VIEWPORTS) {
  for (const theme of THEMES) {
    test(`dev-components Stress Mode @ ${viewport.name} [${theme}]`, async ({
      page,
    }) => {
      await page.setViewportSize({
        width: viewport.width,
        height: viewport.height,
      });
      await prepareTheme(page, theme);

      await page.goto("/dev/components", { waitUntil: "load" });
      await waitForPageReady(page);

      const toggleBtn = page.getByTestId("stress-mode-toggle");
      await toggleBtn.click();
      await expect(toggleBtn).toHaveAttribute("aria-pressed", "true");

      const audit = await auditLayoutInvariants(page);
      expect(audit.dataTheme).toBe(theme);
      expect(audit.scrollWidth).toBeLessThanOrEqual(audit.innerWidth + 1);
      expect(audit.overflowingElements).toEqual([]);
      expect(audit.brokenImages).toEqual([]);
    });
  }
}

for (const viewport of [
  { name: "mobile", width: 375, height: 812 },
  { name: "desktop", width: 1440, height: 900 },
]) {
  test(`dev-components Token Purpose Audit expands cleanly @ ${viewport.name}`, async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];

    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });
    await page.goto("/dev/components", { waitUntil: "load" });
    await waitForPageReady(page);

    const summaryCard = page.getByTestId("token-findings-summary");
    await expect(summaryCard).toBeVisible();

    const copyP0Btn = page.getByTestId("copy-p0-findings");
    if ((await copyP0Btn.count()) > 0) {
      await expect(copyP0Btn).toBeVisible();
      await copyP0Btn.click();
    }

    const copyAllBtn = page.getByTestId("copy-all-findings");
    if ((await copyAllBtn.count()) > 0) {
      await expect(copyAllBtn).toBeVisible();
      await copyAllBtn.click();
    }

    const toggleGroupedBtn = page.getByTestId("toggle-grouped-findings");
    if ((await toggleGroupedBtn.count()) > 0) {
      await toggleGroupedBtn.click();
      await expect(toggleGroupedBtn).toHaveAttribute("aria-expanded", "true");
      await expect(summaryCard.locator("table tbody tr").first()).toBeVisible();
    }

    const expandAllBtn = page.getByTestId("token-audit-expand-all");
    await expandAllBtn.click();
    await expect(expandAllBtn).toHaveText("Thu gọn Token Check");

    const buttonAuditPanel = page.getByTestId("token-audit-panel-button");
    if ((await buttonAuditPanel.locator("table tbody tr").count()) === 0) {
      const togglePassBtn = buttonAuditPanel.getByTestId("toggle-pass-rows");
      if ((await togglePassBtn.count()) > 0) {
        await togglePassBtn.click();
      }
    }
    await expect(buttonAuditPanel.locator("table tbody tr").first()).toBeVisible();

    const audit = await auditLayoutInvariants(page);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
    expect(audit.scrollWidth).toBeLessThanOrEqual(audit.innerWidth + 1);
    expect(audit.overflowingElements).toEqual([]);
  });
}

test("dev-tokens DesktopOnlyGate toggles cleanly by viewport", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/dev/tokens", { waitUntil: "load" });
  await expect(page.locator(".desktop-only-fallback")).toBeVisible();
  await expect(page.locator(".desktop-only-content")).toBeHidden();

  await page.setViewportSize({ width: 768, height: 1024 });
  await expect(page.locator(".desktop-only-fallback")).toBeVisible();
  await expect(page.locator(".desktop-only-content")).toBeHidden();

  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator(".desktop-only-content")).toBeVisible();
  await expect(page.locator(".desktop-only-fallback")).toBeHidden();
});

for (const theme of THEMES) {
  test(`SiteHeader desktop mega-menu & notifications work cleanly [${theme}]`, async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await prepareTheme(page, theme);
    await page.goto("/", { waitUntil: "load" });
    await waitForPageReady(page);

    const firstTrigger = page.getByTestId("header-nav-trigger-giam-sat-cong");
    const incidentTrigger = page.getByTestId("header-nav-trigger-phan-anh-su-co");
    const megaPanel = page.getByTestId("mega-menu-panel");

    await firstTrigger.click();
    await expect(firstTrigger).toHaveAttribute("aria-expanded", "true");
    await expect(megaPanel).toBeVisible();
    await expect(
      megaPanel.getByText("Tra cứu chốt trực thời gian thực")
    ).toBeVisible();
    await waitForPageReady(page);

    // Verify full-width background strips with comfortable centered 1200px 12-col grid
    const headerBox = await page.getByTestId("site-header").boundingBox();
    const brandBox = await page.getByTestId("header-brand-slot").boundingBox();
    const col9Box = await page.getByTestId("header-slot-col9").boundingBox();
    const col12Box = await page.getByTestId("header-slot-col12").boundingBox();
    const nav1Box = await firstTrigger.boundingBox();
    const nav5Box = await page.getByTestId("header-nav-trigger-bao-cao-thong-ke").boundingBox();
    const nav6Box = await page.getByTestId("header-nav-trigger-he-thong-tai-lieu").boundingBox();
    const group0Box = await page.getByTestId("mega-group-0").boundingBox();
    const featuredBox = await page.getByTestId("mega-featured-card").boundingBox();
    const megaBox = await megaPanel.boundingBox();

    expect(headerBox && brandBox && col9Box && col12Box && nav1Box && nav5Box && nav6Box && group0Box && featuredBox && megaBox).toBeTruthy();
    if (headerBox && brandBox && col9Box && col12Box && nav1Box && nav5Box && nav6Box && group0Box && featuredBox && megaBox) {
      // Full-bleed header & dropdown strips across the 1440px viewport
      expect(headerBox.width).toBeGreaterThanOrEqual(1438);
      expect(megaBox.width).toBeGreaterThanOrEqual(1438);

      // Comfortable centered 1200px container inset symmetrically inside 1440px
      expect(brandBox.x).toBeGreaterThanOrEqual(120);
      expect(col12Box.x + col12Box.width).toBeLessThanOrEqual(1320);
      expect(Math.abs(brandBox.x - (1440 - (col12Box.x + col12Box.width)))).toBeLessThanOrEqual(2);

      // Exact 12-column vertical alignment across Row 1, Row 2, and Row 3
      expect(Math.abs(brandBox.x - nav1Box.x)).toBeLessThanOrEqual(1.5);
      expect(Math.abs(nav1Box.x - group0Box.x)).toBeLessThanOrEqual(1.5);
      expect(Math.abs(col9Box.x - nav5Box.x)).toBeLessThanOrEqual(1.5);
      expect(Math.abs(nav5Box.x - featuredBox.x)).toBeLessThanOrEqual(1.5);
      expect(Math.abs((col12Box.x + col12Box.width) - (nav6Box.x + nav6Box.width))).toBeLessThanOrEqual(1.5);
      expect(Math.abs((nav6Box.x + nav6Box.width) - (featuredBox.x + featuredBox.width))).toBeLessThanOrEqual(1.5);
      expect(Math.abs(group0Box.y - featuredBox.y)).toBeLessThanOrEqual(1.5);
      expect(Math.abs((group0Box.y + group0Box.height) - (featuredBox.y + featuredBox.height))).toBeLessThanOrEqual(1.5);
      expect(megaBox.height).toBeLessThanOrEqual(240);

      // Home sub-bar (general info + ticker) is visible and aligned to Col 1
      const infoBar = page.getByTestId("header-info-bar");
      const ticker = page.getByTestId("header-ticker");
      await expect(infoBar).toBeVisible();
      await expect(ticker).toBeVisible();
      const infoBarBox = await infoBar.boundingBox();
      expect(infoBarBox).toBeTruthy();
      if (infoBarBox) {
        expect(Math.abs(infoBarBox.x - brandBox.x)).toBeLessThanOrEqual(1.5);
      }
    }

    let audit = await auditLayoutInvariants(page);
    expect(audit.scrollWidth).toBeLessThanOrEqual(audit.innerWidth + 1);
    expect(audit.overflowingElements).toEqual([]);
    expect(audit.brokenImages).toEqual([]);

    await incidentTrigger.click();
    await expect(incidentTrigger).toHaveAttribute("aria-expanded", "true");
    await expect(
      megaPanel.getByText("Tiếp nhận tin báo & cảnh báo khẩn")
    ).toBeVisible();
    await waitForPageReady(page);

    audit = await auditLayoutInvariants(page);
    expect(audit.scrollWidth).toBeLessThanOrEqual(audit.innerWidth + 1);
    expect(audit.overflowingElements).toEqual([]);
    expect(audit.brokenImages).toEqual([]);

    await page.keyboard.press("Escape");
    await expect(incidentTrigger).toHaveAttribute("aria-expanded", "false");
    await expect(megaPanel).toBeHidden();

    const notifTrigger = page.getByTestId("header-notif-trigger");
    const notifPopover = page.getByTestId("header-notif-popover");
    await notifTrigger.click();
    await expect(notifPopover).toBeVisible();

    audit = await auditLayoutInvariants(page);
    expect(audit.scrollWidth).toBeLessThanOrEqual(audit.innerWidth + 1);
    expect(audit.overflowingElements).toEqual([]);

    await page.keyboard.press("Escape");
    await expect(notifPopover).toBeHidden();

    // Scroll down: Row 1 glides smoothly out of view while Row 2 pins at top: 0 and mega-menu opens right under it
    await page.evaluate(() => window.scrollTo(0, 220));
    await page.waitForTimeout(380);
    const scrolledTopHeaderBox = await page.getByTestId("site-header").boundingBox();
    const stickyNavBox = await page.getByTestId("sticky-nav-region").boundingBox();
    expect(scrolledTopHeaderBox && stickyNavBox).toBeTruthy();
    if (scrolledTopHeaderBox && stickyNavBox) {
      expect(scrolledTopHeaderBox.y + scrolledTopHeaderBox.height).toBeLessThanOrEqual(1);
      expect(Math.abs(stickyNavBox.y)).toBeLessThanOrEqual(1.5);
    }

    await firstTrigger.click();
    await expect(megaPanel).toBeVisible();
    const scrolledMegaBox = await megaPanel.boundingBox();
    expect(stickyNavBox && scrolledMegaBox).toBeTruthy();
    if (stickyNavBox && scrolledMegaBox) {
      expect(
        Math.abs(scrolledMegaBox.y - (stickyNavBox.y + stickyNavBox.height))
      ).toBeLessThanOrEqual(2);
    }
    await page.keyboard.press("Escape");

    // Scroll up slightly at mid-page: Row 1 smoothly glides back into view (Clay-style reveal-on-scroll-up)
    await page.evaluate(() => window.scrollTo(0, 120));
    await page.waitForTimeout(380);
    const revealedTopHeaderBox = await page.getByTestId("site-header").boundingBox();
    expect(revealedTopHeaderBox).toBeTruthy();
    if (revealedTopHeaderBox) {
      expect(Math.abs(revealedTopHeaderBox.y)).toBeLessThanOrEqual(1.5);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(380);

    // Check minimum desktop width 1024px has zero overflow
    await page.setViewportSize({ width: 1024, height: 768 });
    await firstTrigger.click();
    await expect(megaPanel).toBeVisible();
    audit = await auditLayoutInvariants(page);
    expect(audit.scrollWidth).toBeLessThanOrEqual(audit.innerWidth + 1);
    expect(audit.overflowingElements).toEqual([]);
    await page.keyboard.press("Escape");

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test(`SiteHeader mobile drawer & accordion work cleanly [${theme}]`, async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 375, height: 812 });
    await prepareTheme(page, theme);
    await page.goto("/", { waitUntil: "load" });
    await waitForPageReady(page);

    await expect(page.getByTestId("header-brand-mobile")).toBeVisible();
    await expect(page.getByTestId("header-brand-desktop")).toBeHidden();
    await expect(page.getByTestId("header-ticker")).toBeVisible();
    await expect(page.getByTestId("header-general-info")).toBeHidden();

    const mobileToggle = page.getByTestId("mobile-menu-toggle");
    const mobileDrawer = page.getByTestId("mobile-nav-drawer");

    await mobileToggle.click();
    await expect(mobileToggle).toHaveAttribute("aria-expanded", "true");
    await expect(mobileDrawer).toBeVisible();
    await expect
      .poll(async () => {
        const box = await mobileDrawer.boundingBox();
        return box ? Math.round(box.x) : -999;
      })
      .toBe(0);
    await expect(
      mobileDrawer.getByRole("link", { name: "Đăng nhập" })
    ).toBeVisible();
    await expect(
      mobileDrawer.getByPlaceholder("Nhập tìm kiếm...")
    ).toBeVisible();
    await waitForPageReady(page);

    let audit = await auditLayoutInvariants(page);
    expect(audit.scrollWidth).toBeLessThanOrEqual(audit.innerWidth + 1);
    expect(audit.overflowingElements).toEqual([]);
    expect(audit.brokenImages).toEqual([]);

    await mobileDrawer.getByRole("button", { name: "Tuần tra & Ca trực" }).click();
    await expect(
      mobileDrawer.getByRole("link", { name: /Lịch trực tuần/i })
    ).toBeVisible();
    await waitForPageReady(page);

    audit = await auditLayoutInvariants(page);
    expect(audit.scrollWidth).toBeLessThanOrEqual(audit.innerWidth + 1);
    expect(audit.overflowingElements).toEqual([]);
    expect(audit.brokenImages).toEqual([]);

    await page.getByTestId("mobile-drawer-close").click();
    await expect(mobileToggle).toHaveAttribute("aria-expanded", "false");

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test(`SiteFooter 12-column grid aligns cleanly with SiteHeader [${theme}]`, async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const consoleErrors: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await prepareTheme(page, theme);
    await page.goto("/", { waitUntil: "load" });
    await waitForPageReady(page);

    const footer = page.getByTestId("site-footer");
    const brandCol = page.getByTestId("footer-brand-col");
    const col0 = page.getByTestId("footer-col-0");
    const col1 = page.getByTestId("footer-col-1");
    const col2 = page.getByTestId("footer-col-2");

    await footer.scrollIntoViewIfNeeded();
    await expect(footer).toBeVisible();

    expect(await col0.locator("a").count()).toBe(6);
    expect(await col1.locator("a").count()).toBe(6);
    expect(await col2.locator("a").count()).toBe(6);

    const headerBrandBox = await page.getByTestId("header-brand-slot").boundingBox();
    const headerCol9Box = await page.getByTestId("header-slot-col9").boundingBox();
    const headerCol12Box = await page.getByTestId("header-slot-col12").boundingBox();
    const nav4Box = await page.getByTestId("header-nav-trigger-nhan-su-phan-cong").boundingBox();
    const nav6Box = await page.getByTestId("header-nav-trigger-he-thong-tai-lieu").boundingBox();

    const footerBox = await footer.boundingBox();
    const brandColBox = await brandCol.boundingBox();
    const col0Box = await col0.boundingBox();
    const col1Box = await col1.boundingBox();
    const col2Box = await col2.boundingBox();

    expect(
      headerBrandBox &&
        headerCol9Box &&
        headerCol12Box &&
        nav4Box &&
        nav6Box &&
        footerBox &&
        brandColBox &&
        col0Box &&
        col1Box &&
        col2Box
    ).toBeTruthy();

    if (
      headerBrandBox &&
      headerCol9Box &&
      headerCol12Box &&
      nav4Box &&
      nav6Box &&
      footerBox &&
      brandColBox &&
      col0Box &&
      col1Box &&
      col2Box
    ) {
      expect(footerBox.width).toBeGreaterThanOrEqual(1438);
      // 12-column horizontal alignment with SiteHeader: Cols 1-6 brand, Col 7, Col 9, Col 11, Col 12 right
      expect(Math.abs(brandColBox.x - headerBrandBox.x)).toBeLessThanOrEqual(1.5);
      const brandToNavGap = col0Box.x - (brandColBox.x + brandColBox.width);
      expect(brandToNavGap).toBeGreaterThanOrEqual(6);
      expect(brandToNavGap).toBeLessThanOrEqual(12);
      expect(Math.abs(col0Box.x - nav4Box.x)).toBeLessThanOrEqual(1.5);
      expect(Math.abs(col1Box.x - headerCol9Box.x)).toBeLessThanOrEqual(1.5);
      expect(Math.abs(col2Box.x - nav6Box.x)).toBeLessThanOrEqual(1.5);
      expect(
        Math.abs(col2Box.x + col2Box.width - (headerCol12Box.x + headerCol12Box.width))
      ).toBeLessThanOrEqual(1.5);

      // Top alignment across brand col + 3 link headings
      expect(Math.abs(brandColBox.y - col0Box.y)).toBeLessThanOrEqual(1.5);
      expect(Math.abs(col0Box.y - col1Box.y)).toBeLessThanOrEqual(1.5);
      expect(Math.abs(col1Box.y - col2Box.y)).toBeLessThanOrEqual(1.5);
    }

    const audit = await auditLayoutInvariants(page);
    expect(audit.scrollWidth).toBeLessThanOrEqual(audit.innerWidth + 1);
    expect(audit.overflowingElements).toEqual([]);
    expect(audit.brokenImages).toEqual([]);
    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });
}

test("article-detail TOC and share rails remain sticky when scrolling on desktop", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/bai-viet/giam-sat-cong-chot-dong-xuyen-quet-qr", {
    waitUntil: "load",
  });
  await waitForPageReady(page);

  await page.evaluate(() => window.scrollTo(0, 1200));
  await page.waitForTimeout(300);

  const tocBox = await page.getByTestId("article-toc-sticky").boundingBox();
  const shareBox = await page.getByTestId("article-share-sticky").boundingBox();

  expect(tocBox && shareBox).toBeTruthy();
  if (tocBox && shareBox) {
    expect(tocBox.y).toBeGreaterThanOrEqual(96);
    expect(tocBox.y).toBeLessThanOrEqual(116);
    expect(shareBox.y).toBeGreaterThanOrEqual(96);
    expect(shareBox.y).toBeLessThanOrEqual(116);
  }
});
