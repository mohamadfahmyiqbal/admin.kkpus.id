import { test, expect, type Page } from "@playwright/test";

// ── Token routing HALAMAN (replikasi encodePageToken dari utils/helpers) ──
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
  // Buka halaman awal agar service worker / router siap, lalu siapkan auth state.
  await page.goto("/");
  await page.waitForLoadState("networkidle");

  await page.evaluate((ud) => {
    localStorage.setItem("userData", JSON.stringify(ud));
  }, USER_DATA);

  const token = makePageToken(pageName);
  await page.goto(`/${token}`);
  await page.waitForLoadState("networkidle");

  // Tunggu shell LayoutGlobal tayang (breadcrumb navigation).
  await page.locator('nav[aria-label="Breadcrumb halaman"]').waitFor({
    state: "attached",
    timeout: 5000,
  });
}

test.describe("LayoutGlobal — functional", () => {
  test("renders shell: skip link, header, breadcrumb, page title, main landmark", async ({
    page,
  }) => {
    await gotoProtectedPage(page, "dashboard");

    await expect(page.locator('a[href="#main-content"]')).toBeVisible();
    await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
    await expect(page.getByRole("main")).toHaveAttribute("id", "main-content");
    await expect(
      page.locator('nav[aria-label="Breadcrumb halaman"]'),
    ).toBeVisible();
  });

  test("breadcrumb shows group + title for non-dashboard page", async ({ page }) => {
    await gotoProtectedPage(page, "membersPage");

    const breadcrumb = page.locator('nav[aria-label="Breadcrumb halaman"]');
    await expect(breadcrumb).toContainText("Dashboard");
    await expect(breadcrumb).toContainText("Anggota");
    await expect(breadcrumb).toContainText("Anggota");
  });

  test("breadcrumb per group renders correctly", async ({ page }) => {
    const cases: Array<[string, string, string]> = [
      ["simpananDashboard", "Simpanan", "Dashboard"],
      ["jualBeliDashboard", "Jual Beli", "Dashboard"],
      ["pinjamanList", "Pinjaman Lunak", "List"],
      ["arisanBatchPage", "Arisan", "Arisan Batch"],
      ["tabunganList", "Tabungan", "List"],
      ["investasiHalalList", "Investasi Halal", "List"],
      ["pendanaanSyariahList", "Pendanaan Syariah", "List"],
      ["akadConfigPage", "Konfigurasi", "Akad"],
    ];

    for (const [pageName, group, title] of cases) {
      await gotoProtectedPage(page, pageName);
      const breadcrumb = page.locator('nav[aria-label="Breadcrumb halaman"]');
      await expect(breadcrumb).toContainText("Dashboard");
      await expect(breadcrumb).toContainText(group);
      await expect(breadcrumb).toContainText(title);
    }
  });

  test("page title matches PAGE_META for known pages", async ({ page }) => {
    await gotoProtectedPage(page, "simpananConfigPage");
    await expect(page.getByRole("heading", { name: "Nominal Simpanan" })).toBeVisible();

    await gotoProtectedPage(page, "jualBeliMarginConfigPage");
    await expect(page.getByRole("heading", { name: "Margin" })).toBeVisible();

    await gotoProtectedPage(page, "globalConfigPage");
    await expect(page.getByRole("heading", { name: "Global Config" })).toBeVisible();
  });

  test("unknown page falls back to page name as title", async ({ page }) => {
    const token = makePageToken("tidakAdaHalaman");
    await page.goto("/");
    await page.evaluate((ud) => localStorage.setItem("userData", JSON.stringify(ud)), USER_DATA);
    await page.goto(`/${token}`);
    await page.waitForLoadState("networkidle");

    await expect(page.getByRole("heading", { name: "tidakAdaHalaman" })).toBeVisible();
  });

  test("active breadcrumb item has aria-current=page", async ({ page }) => {
    await gotoProtectedPage(page, "membersPage");

    const items = page.locator('nav[aria-label="Breadcrumb halaman"] [aria-current="page"]');
    await expect(items).toHaveCount(1);
    await expect(items).toHaveText("Anggota");
  });

  test("footer shows current year and legal links", async ({ page }) => {
    await gotoProtectedPage(page, "dashboard");

    const year = new Date().getFullYear().toString();
    await expect(page.getByText(new RegExp(`© ${year}`))).toBeVisible();
    await expect(page.getByRole("button", { name: "Bantuan" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Kebijakan Privasi" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Syarat & Ketentuan" })).toBeVisible();
  });

  test("skip link points to main content", async ({ page }) => {
    await gotoProtectedPage(page, "dashboard");

    const skip = page.locator('a[href="#main-content"]');
    await expect(skip).toBeVisible();
    await expect(page.getByRole("main")).toHaveAttribute("id", "main-content");
  });

  test("desktop: no sidebar toggle button and no backdrop", async ({ page }) => {
    await gotoProtectedPage(page, "dashboard");

    await expect(page.getByRole("button", { name: "Toggle sidebar" })).not.toBeVisible();
    await expect(
      page.locator(".dashboard-sidebar-backdrop.show"),
    ).not.toBeVisible();
  });

  test("mobile: toggle sidebar opens, backdrop appears, body scroll locked", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await gotoProtectedPage(page, "dashboard");

    await page.getByRole("button", { name: "Toggle sidebar" }).click();
    await expect(
      page.locator(".dashboard-sidebar-backdrop.show"),
    ).toBeVisible();
    await expect(page.locator("#main-wrapper")).toHaveClass(/show-sidebar/);
    await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
  });

  test("mobile: clicking backdrop closes sidebar and restores scroll", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await gotoProtectedPage(page, "dashboard");

    await page.getByRole("button", { name: "Toggle sidebar" }).click();
    await expect(
      page.locator(".dashboard-sidebar-backdrop.show"),
    ).toBeVisible();

    await page.locator(".dashboard-sidebar-backdrop.show").click();
    await expect(page.locator("#main-wrapper")).not.toHaveClass(/show-sidebar/);
    await expect(
      page.locator(".dashboard-sidebar-backdrop.show"),
    ).not.toBeVisible();
    await expect(page.locator("body")).toHaveCSS("overflow", "");
  });

  test("logout clears localStorage and navigates away", async ({ page }) => {
    await gotoProtectedPage(page, "dashboard");

    // Buka menu pengguna lalu klik Keluar.
    await page.getByRole("button", { name: "Menu pengguna" }).click();
    await page.getByRole("menuitem", { name: "Keluar" }).click();

    const userData = await page.evaluate(() => localStorage.getItem("userData"));
    expect(userData).toBeNull();

    // URL harus berubah dari halaman terlindungi.
    await expect(page).not.toHaveURL(/\/[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\./);
  });
});
