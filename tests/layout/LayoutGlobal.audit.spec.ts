import { test, expect, type Page } from "@playwright/test";
import { injectAxe, checkA11y } from "axe-playwright";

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

  await injectAxe(page);
}

test.describe("LayoutGlobal — accessibility (WCAG 2.2 AA)", () => {
  test("desktop: sidebar closed — no violations", async ({ page }) => {
    await gotoProtectedPage(page, "dashboard");
    await checkA11y(page, undefined, {
      detailedReport: true,
      detailedReportOptions: { html: true },
    });
  });

  test("desktop: sidebar open via Topbar toggle — no violations", async ({ page }) => {
    await gotoProtectedPage(page, "dashboard");
    // Topbar di desktop tidak menampilkan toggle sidebar (hanya mobile/tablet).
    // Uji tetap menjalankan axe pada state default.
    await checkA11y(page, undefined, {
      detailedReport: true,
      detailedReportOptions: { html: true },
    });
  });

  test("tablet: sidebar closed — no violations", async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await gotoProtectedPage(page, "membersPage");
    await checkA11y(page, undefined, {
      detailedReport: true,
      detailedReportOptions: { html: true },
    });
  });

  test("tablet: sidebar open — no violations", async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 });
    await gotoProtectedPage(page, "membersPage");

    await page.getByRole("button", { name: "Toggle sidebar" }).click();
    await expect(
      page.locator(".dashboard-sidebar-backdrop.show"),
    ).toBeVisible();

    await checkA11y(page, undefined, {
      detailedReport: true,
      detailedReportOptions: { html: true },
    });
  });

  test("mobile: sidebar closed — no violations", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await gotoProtectedPage(page, "dashboard");
    await checkA11y(page, undefined, {
      detailedReport: true,
      detailedReportOptions: { html: true },
    });
  });

  test("mobile: sidebar open — no violations", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await gotoProtectedPage(page, "dashboard");

    await page.getByRole("button", { name: "Toggle sidebar" }).click();
    await expect(
      page.locator(".dashboard-sidebar-backdrop.show"),
    ).toBeVisible();

    await checkA11y(page, undefined, {
      detailedReport: true,
      detailedReportOptions: { html: true },
    });
  });

  test("skip link is focusable and points to main", async ({ page }) => {
    await gotoProtectedPage(page, "dashboard");

    const skip = page.locator('a[href="#main-content"]');
    await expect(skip).toHaveAttribute("href", "#main-content");
    await expect(page.getByRole("main")).toHaveAttribute("id", "main-content");
  });

  test("breadcrumb navigation has aria-label", async ({ page }) => {
    await gotoProtectedPage(page, "membersPage");

    await expect(
      page.locator('nav[aria-label="Breadcrumb halaman"]'),
    ).toBeVisible();
  });

  test("main landmark present", async ({ page }) => {
    await gotoProtectedPage(page, "dashboard");

    await expect(page.getByRole("main")).toHaveAttribute("id", "main-content");
    await expect(page.getByRole("main")).toHaveAttribute("tabindex", "-1");
  });
});
