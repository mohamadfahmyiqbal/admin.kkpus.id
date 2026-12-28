import { test, expect, type Page } from "@playwright/test";

const SPLASH_URL = "/";

const desktopViewport = { width: 1920, height: 1080 };
const mobileViewport = { width: 375, height: 667 };
const tabletViewport = { width: 768, height: 1024 };

async function gotoSplashFrozen(page: Page) {
  // Freeze waktu: progress pct 0% dan tidak ada rAF agar elemen stabil untuk screenshot.
  await page.clock.install({ time: new Date("2026-12-28T00:00:00Z").getTime() });
  await page.goto(SPLASH_URL);
  await page.waitForLoadState("networkidle");
  await page.locator('[data-testid="splash-logo"]').waitFor({ state: "attached", timeout: 5000 });
  await page.evaluate(() => document.fonts.ready);
  await page.locator("img").first().evaluate((img) => img.decode()).catch(() => {});
  await page.addStyleTag({ content: "* { animation: none !important; transition: none !important; backdrop-filter: none !important; box-shadow: none !important; }" });
}

async function gotoAndPause(page) {
  await page.goto(SPLASH_URL);
  await page.waitForLoadState("networkidle");
  await page.locator('[data-testid="splash-logo"]').waitFor({ state: "attached", timeout: 5000 });
  await page.locator('[data-testid="splash-pause-btn"]').click();
  await page.waitForTimeout(300);
}

test.describe("SplashPage Visual Regression - Desktop", () => {
  test.use({ viewport: desktopViewport });

  test("hero section only", async ({ page }) => {
    await gotoSplashFrozen(page);
    const hero = page.locator(".splashx-content");
    await expect(hero).toHaveScreenshot("splash-desktop-hero.png", {
      maxDiffPixels: 50,
      threshold: 0.2,
    });
  });

  test("progress bar at initial state (0%)", async ({ page }) => {
    await gotoSplashFrozen(page);
    const progressBar = page.locator('[data-testid="splash-progress-bar"]');
    await expect(progressBar).toHaveScreenshot("splash-desktop-progress-initial.png", {
      maxDiffPixels: 30,
      threshold: 0.15,
    });
  });
});

test.describe("SplashPage Visual Regression - Mobile", () => {
  test.use({ viewport: mobileViewport });

  test("stacked controls on mobile", async ({ page }) => {
    await page.goto(SPLASH_URL);
    await page.waitForLoadState("networkidle");
    const controls = page.locator(".splashx-actions");
    await expect(controls).toHaveScreenshot("splash-mobile-controls.png", {
      maxDiffPixels: 50,
      threshold: 0.2,
    });
  });
});

test.describe("SplashPage Visual Regression - Tablet", () => {
  test.use({ viewport: tabletViewport });

  test("hero section on tablet", async ({ page }) => {
    await gotoSplashFrozen(page);
    const hero = page.locator(".splashx-content");
    await expect(hero).toHaveScreenshot("splash-tablet-hero.png", {
      maxDiffPixels: 50,
      threshold: 0.2,
    });
  });
});

test.describe("SplashPage Visual Regression - Pause State", () => {
  test.use({ viewport: desktopViewport });

  test("paused state — pause button shows play, aria-pressed=true", async ({ page }) => {
    await gotoAndPause(page);

    const pauseBtn = page.locator('[data-testid="splash-pause-btn"]');
    await expect(pauseBtn).toHaveScreenshot("splash-pause-button-play.png", {
      maxDiffPixels: 30,
      threshold: 0.15,
    });
    await expect(pauseBtn).toContainText("Lanjutkan");
    await expect(pauseBtn).toHaveAttribute("aria-pressed", "true");
  });
});

test.describe("SplashPage Visual Regression - Skip Interaction", () => {
  test.use({ viewport: desktopViewport });

  test("skip button visible and accessible", async ({ page }) => {
    await page.goto(SPLASH_URL);
    await page.waitForLoadState("networkidle");
    await page.locator('[data-testid="splash-logo"]').waitFor({ state: "attached", timeout: 5000 });

    const skipBtn = page.locator('[data-testid="splash-skip-btn"]');
    await expect(skipBtn).toBeVisible();
    await expect(skipBtn).toHaveAttribute("aria-label", "Lewati halaman pembuka dan langsung ke login");
  });
});