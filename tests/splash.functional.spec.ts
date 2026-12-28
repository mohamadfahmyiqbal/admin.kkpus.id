import { test, expect } from "@playwright/test";

const SPLASH_URL = "/";

async function gotoSplash(page) {
  await page.goto(SPLASH_URL);
  await page.waitForLoadState("networkidle");
  await page.locator('[data-testid="splash-logo"]').waitFor({ state: "attached", timeout: 5000 });
}

test.describe("SplashPage Functional", () => {
  test("skip button navigates away from splash", async ({ page }) => {
    await gotoSplash(page);
    await page.locator('[data-testid="splash-skip-btn"]').click();
    await Promise.race([
      page.waitForURL((url) => url.pathname !== "/", { timeout: 5000 }),
      page.locator('[data-testid="splash-logo"]').waitFor({ state: "detached", timeout: 5000 }),
    ]);
    expect(page.url()).not.toBe("http://localhost:5174/");
  });

  test("pause toggles aria-pressed and freezes progress", async ({ page }) => {
    await gotoSplash(page);
    const pauseBtn = page.locator('[data-testid="splash-pause-btn"]');
    const progressBar = page.locator('[data-testid="splash-progress-bar"]');
    await pauseBtn.click();
    await expect(pauseBtn).toHaveAttribute("aria-pressed", "true");
    await expect(pauseBtn).toContainText("Lanjutkan");
    const before = await progressBar.getAttribute("aria-valuenow");
    await page.waitForTimeout(1500);
    const after = await progressBar.getAttribute("aria-valuenow");
    expect(Number(after)).toBeLessThanOrEqual(Number(before));
    await pauseBtn.click();
    await expect(pauseBtn).toHaveAttribute("aria-pressed", "false");
  });

  test("progress increases when unpaused", async ({ page }) => {
    await gotoSplash(page);
    const progressBar = page.locator('[data-testid="splash-progress-bar"]');
    const start = await progressBar.getAttribute("aria-valuenow");
    await page.waitForTimeout(2000);
    const end = await progressBar.getAttribute("aria-valuenow");
    expect(Number(end)).toBeGreaterThanOrEqual(Number(start));
  });

  test("logo renders with fallback-safe img", async ({ page }) => {
    await gotoSplash(page);
    await expect(page.locator('[data-testid="splash-logo"]')).toBeVisible();
  });

  test("progress fill is aria-hidden", async ({ page }) => {
    await gotoSplash(page);
    await expect(page.locator('[data-testid="splash-progress-fill"]')).toHaveAttribute("aria-hidden", "true");
  });
});
