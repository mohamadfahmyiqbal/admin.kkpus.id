import { test, expect, type Page } from "@playwright/test";

function base64Url(str: string): string {
  return Buffer.from(str, "utf8")
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

function makePageToken(page: string): string {
  const now = Date.now();
  const header = base64Url(JSON.stringify({ alg: "none", typ: "JWT", ver: "1.0" }));
  const data = base64Url(
    JSON.stringify({
      page,
      _v: "1.0",
      _ts: now,
      _exp: now + 1440 * 60 * 1000,
      _src: "encode",
    }),
  );
  return `${header}.${data}.`;
}

const USER_DATA = { name: "Test User", roles: ["admin"] };

async function gotoProtectedPage(page: Page, pageName: string) {
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  await page.evaluate((ud) => {
    localStorage.setItem("userData", JSON.stringify(ud));
  }, USER_DATA);

  await page.goto(`/${makePageToken(pageName)}`);
  await page.waitForLoadState("networkidle");
  await page.locator('nav[aria-label="Breadcrumb halaman"]').waitFor({
    state: "attached",
    timeout: 5000,
  });

  // Stabilkan animasi untuk snapshot yang deterministik.
  await page.addStyleTag({
    content: `
      * { animation: none !important; transition: none !important; }
      .fade-in { animation: none !important; }
      .dashboard-sidebar-backdrop { transition: none !important; }
    `,
  });
}

test.describe("LayoutGlobal — visual regression", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("desktop: dashboard, sidebar closed", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await gotoProtectedPage(page, "dashboard");
    await expect(page.locator("main")).toBeVisible();
    await expect(page).toHaveScreenshot("layout-global-desktop-dashboard.png");
  });

  test("desktop: membersPage, sidebar closed", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await gotoProtectedPage(page, "membersPage");
    await expect(page.locator("main")).toBeVisible();
    await expect(page).toHaveScreenshot("layout-global-desktop-members.png");
  });

  test("tablet: dashboard, sidebar closed", async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await gotoProtectedPage(page, "dashboard");
    await expect(page.locator("main")).toBeVisible();
    await expect(page).toHaveScreenshot("layout-global-tablet-dashboard.png");
  });

  test("tablet: dashboard, sidebar open", async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await gotoProtectedPage(page, "dashboard");

    await page.getByRole("button", { name: "Toggle sidebar" }).click();
    await expect(page.locator(".dashboard-sidebar-backdrop.show")).toBeVisible();
    await expect(page).toHaveScreenshot("layout-global-tablet-sidebar-open.png");
  });

  test("mobile: dashboard, sidebar closed", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await gotoProtectedPage(page, "dashboard");
    await expect(page.locator("main")).toBeVisible();
    await expect(page).toHaveScreenshot("layout-global-mobile-dashboard.png");
  });

  test("mobile: dashboard, sidebar open", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await gotoProtectedPage(page, "dashboard");

    await page.getByRole("button", { name: "Toggle sidebar" }).click();
    await expect(page.locator(".dashboard-sidebar-backdrop.show")).toBeVisible();
    await expect(page).toHaveScreenshot("layout-global-mobile-sidebar-open.png");
  });

  test("mobile: membersPage, sidebar open", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await gotoProtectedPage(page, "membersPage");

    await page.getByRole("button", { name: "Toggle sidebar" }).click();
    await expect(page.locator(".dashboard-sidebar-backdrop.show")).toBeVisible();
    await expect(page).toHaveScreenshot("layout-global-mobile-members-sidebar.png");
  });
});
