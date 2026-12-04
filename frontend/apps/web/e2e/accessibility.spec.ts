import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const THEMES = ["light", "dark"] as const;
type Theme = (typeof THEMES)[number];

const DESKTOP_ROUTES: ReadonlyArray<{ path: string; name: string }> = [
  { path: "/", name: "home" },
  {
    path: "/bai-viet/giam-sat-cong-chot-dong-xuyen-quet-qr",
    name: "article-detail",
  },
  { path: "/khong-ton-tai", name: "not-found" },
  { path: "/dev/components", name: "dev-components" },
  { path: "/dev/tokens", name: "dev-tokens" },
];

async function prepareTheme(page: Page, theme: Theme) {
  await page.addInitScript((targetTheme) => {
    try {
      window.localStorage.setItem("rural-safe-theme", targetTheme);
    } catch {
      // Ignore storage access errors in restricted modes
    }
  }, theme);
}

async function waitForPageReady(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((resolve) => window.setTimeout(resolve, 120));
    await new Promise((resolve) =>
      window.requestAnimationFrame(() =>
        window.requestAnimationFrame(() => resolve(undefined))
      )
    );

    let pending = document
      .getAnimations()
      .filter((anim) => anim.effect?.getTiming().iterations !== Infinity);
    while (pending.length > 0) {
      await Promise.all(
        pending.map((anim) => anim.finished.catch(() => undefined))
      );
      pending = document
        .getAnimations()
        .filter(
          (anim) =>
            anim.playState === "running" &&
            anim.effect?.getTiming().iterations !== Infinity
        );
    }
  });
}

async function expectNoWcagViolations(page: Page, contextLabel: string) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  const summary = results.violations.map((violation) => ({
    id: violation.id,
    impact: violation.impact,
    help: violation.help,
    helpUrl: violation.helpUrl,
    targets: violation.nodes.map((node) => node.target.join(" ")),
  }));

  expect(
    summary,
    `WCAG violations detected on ${contextLabel}:\n${JSON.stringify(summary, null, 2)}`
  ).toEqual([]);
}

for (const route of DESKTOP_ROUTES) {
  for (const theme of THEMES) {
    test(`a11y WCAG AA: ${route.name} @ desktop [${theme}]`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await prepareTheme(page, theme);
      await page.goto(route.path, { waitUntil: "load" });
      await waitForPageReady(page);

      await expectNoWcagViolations(page, `${route.path} desktop [${theme}]`);
    });
  }
}

for (const theme of THEMES) {
  test(`a11y WCAG AA: home @ mobile [${theme}]`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await prepareTheme(page, theme);
    await page.goto("/", { waitUntil: "load" });
    await waitForPageReady(page);

    await expectNoWcagViolations(page, `/ mobile [${theme}]`);
  });

  test(`a11y WCAG AA: article-detail @ mobile [${theme}]`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await prepareTheme(page, theme);
    await page.goto("/bai-viet/giam-sat-cong-chot-dong-xuyen-quet-qr", {
      waitUntil: "load",
    });
    await waitForPageReady(page);

    await expectNoWcagViolations(
      page,
      `/bai-viet/giam-sat-cong-chot-dong-xuyen-quet-qr mobile [${theme}]`
    );
  });

  test(`a11y WCAG AA: home desktop mega-menu open [${theme}]`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await prepareTheme(page, theme);
    await page.goto("/", { waitUntil: "load" });
    await waitForPageReady(page);

    const firstTrigger = page.getByTestId("header-nav-trigger-giam-sat-cong");
    const megaPanel = page.getByTestId("mega-menu-panel");
    await firstTrigger.click();
    await expect(megaPanel).toBeVisible();
    await page.waitForTimeout(250);

    await expectNoWcagViolations(
      page,
      `/ desktop mega-menu open [${theme}]`
    );
  });
}

