import { test, expect } from "@playwright/test";

/* ------------------------------------------------------------------ */
/* LoginScreen — Visual Regression Tests                              */
/* Layer 2: Visual Regression (screenshot diff + responsive + theme)  */
/* ------------------------------------------------------------------ */

const LOGIN_URL = "/authLogin";

// Helper: open login page, wait for splash redirect, wait for login screen visible
const openLogin = async ({ page }) => {
  await page.goto(LOGIN_URL);
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(7000); // SplashPage timer (~6 detik)
  await page.locator('[data-testid="login-screen"]').first().waitFor({
    state: "visible",
    timeout: 15000,
  });
};

test.describe("LoginScreen — Visual Regression", () => {
  test.beforeEach(openLogin);

  test("light mode - desktop baseline", async ({ page }) => {
    await expect(page).toHaveScreenshot("login-light-desktop.png", {
      maxDiffPixelRatio: 0.01,
      fullPage: true,
    });
  });

  test("dark mode - desktop", async ({ page }) => {
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-theme", "dark");
      document.documentElement.setAttribute("data-bs-theme", "dark");
    });
    await page.waitForTimeout(500);
    await expect(page).toHaveScreenshot("login-dark-desktop.png", {
      maxDiffPixelRatio: 0.01,
      fullPage: true,
    });
  });

  test("mobile viewport - light mode", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(1000);
    await expect(page).toHaveScreenshot("login-mobile-light.png", {
      maxDiffPixelRatio: 0.01,
      fullPage: true,
    });
  });

  test("tablet viewport - light mode", async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(1000);
    await expect(page).toHaveScreenshot("login-tablet-light.png", {
      maxDiffPixelRatio: 0.01,
      fullPage: true,
    });
  });

  test("submit button hover state", async ({ page }) => {
    const btn = page.locator('[data-testid="submit-btn"]');
    await btn.hover();
    await page.waitForTimeout(500);
    await expect(page).toHaveScreenshot("login-hover-desktop.png", {
      maxDiffPixelRatio: 0.01,
      fullPage: true,
    });
  });

  test("form card focus state", async ({ page }) => {
    const emailIn = page.locator('[data-testid="email-input"]');
    await emailIn.focus();
    await page.waitForTimeout(500);
    await expect(page).toHaveScreenshot("login-focus-desktop.png", {
      maxDiffPixelRatio: 0.01,
      fullPage: true,
    });
  });
});
