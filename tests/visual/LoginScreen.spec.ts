import { test, expect } from "@playwright/test";

const LOGIN_URL = "/authLogin";

const desktopViewport = { width: 1920, height: 1080 };
const tabletViewport = { width: 768, height: 1024 };
const mobileViewport = { width: 375, height: 667 };

test.describe("LoginScreen Visual Regression - Desktop Light", () => {
  test.use({ viewport: desktopViewport });

  test("full page", async ({ page }) => {
    await page.goto(LOGIN_URL);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(500);
    await expect(page).toHaveScreenshot("login-desktop-light.png", {
      fullPage: true,
      animations: "disabled",
    });
  });
});

test.describe("LoginScreen Visual Regression - Desktop Dark", () => {
  test.use({ viewport: desktopViewport });

  test.beforeEach(async ({ page }) => {
    await page.goto(LOGIN_URL);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-theme", "dark");
      document.documentElement.setAttribute("data-bs-theme", "dark");
    });
    await page.waitForTimeout(300);
  });

  test("full page", async ({ page }) => {
    await expect(page).toHaveScreenshot("login-desktop-dark.png", {
      fullPage: true,
      animations: "disabled",
    });
  });
});

test.describe("LoginScreen Visual Regression - Tablet", () => {
  test.use({ viewport: tabletViewport });

  test("full page light", async ({ page }) => {
    await page.goto(LOGIN_URL);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(500);
    await expect(page).toHaveScreenshot("login-tablet-light.png", {
      fullPage: true,
      animations: "disabled",
    });
  });

  test("full page dark", async ({ page }) => {
    await page.goto(LOGIN_URL);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-theme", "dark");
      document.documentElement.setAttribute("data-bs-theme", "dark");
    });
    await page.waitForTimeout(300);
    await expect(page).toHaveScreenshot("login-tablet-dark.png", {
      fullPage: true,
      animations: "disabled",
    });
  });
});

test.describe("LoginScreen Visual Regression - Mobile", () => {
  test.use({ viewport: mobileViewport });

  test("full page light", async ({ page }) => {
    await page.goto(LOGIN_URL);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(500);
    await expect(page).toHaveScreenshot("login-mobile-light.png", {
      fullPage: true,
      animations: "disabled",
    });
  });

  test("full page dark", async ({ page }) => {
    await page.goto(LOGIN_URL);
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(500);
    await page.evaluate(() => {
      document.documentElement.setAttribute("data-theme", "dark");
      document.documentElement.setAttribute("data-bs-theme", "dark");
    });
    await page.waitForTimeout(300);
    await expect(page).toHaveScreenshot("login-mobile-dark.png", {
      fullPage: true,
      animations: "disabled",
    });
  });
});
