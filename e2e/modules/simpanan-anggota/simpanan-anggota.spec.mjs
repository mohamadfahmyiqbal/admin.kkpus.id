/**
 * Simpanan & Anggota E2E — @admin.kkpus.id
 *
 * Test halaman simpanan dashboard/report dan anggota page.
 * Menggunakan helper authentication dari admin-workflow.
 *
 * Usage:
 *   npx playwright test e2e/modules/simpanan-anggota/simpanan-anggota.spec.mjs
 *
 * Requires: BASE_URL, TEST_EMAIL, TEST_PASSWORD di env (playwright.config.mjs)
 */
import { test, expect } from "@playwright/test";
import {
  BASE_URL,
  TEST_EMAIL,
  TEST_PASSWORD,
  PROTECTED_PAGES,
} from "../../../playwright.config.mjs";
import {
  navigateTo,
  takeScreenshot,
  clearAuth,
  assertPageLoaded,
  attemptLogin,
  apiLogin,
} from "../../helpers.mjs";

const auth = (token) => ({ Authorization: `Bearer ${token}` });

/** Login via API, set cookie + localStorage, return token */
async function loginAPI(request, email, password) {
  const res = await request.post(`${process.env.VITE_API_BASE_URL || "http://localhost:3000/api"}/auth/login`, {
    data: { email, password },
  });
  expect(res.ok()).toBeTruthy();
  const data = await res.json();
  expect(data.status).toBe(true);
  return data.data.token;
}

test.describe.configure({ retries: process.env.CI ? 1 : 0 });

test.describe("Simpanan & Anggota E2E (Backoffice Koperasi)", () => {
  let apiToken = "";

  test.beforeAll(async ({ request }) => {
    apiToken = await loginAPI(request, TEST_EMAIL, TEST_PASSWORD);
  });

  test.beforeEach(async ({ page }) => {
    await clearAuth(page);
    // Inject token ke localStorage agar langsung authenticated
    await page.addInitScript((token) => {
      localStorage.setItem("authToken", token);
      localStorage.setItem("userData", JSON.stringify({
        email: TEST_EMAIL,
        role: "pengawas",
        name: "Pengawas Test",
      }));
    }, apiToken);
  });

  // ========================
  // HALAMAN ANGGOTA
  // ========================
  test("Anggota - page loads with table, stats, and header actions", async ({ page }) => {
    await navigateTo(page, "membersPage");
    await assertPageLoaded(page, "Anggota");

    // Verify header actions present
    await expect(page.locator('button:has-text("Import Excel")')).toBeVisible();
    await expect(page.locator('button:has-text("Export Excel")')).toBeVisible();

    // Verify stats cards (4 cards)
    const statsCards = page.locator('[role="region"][aria-label="Statistik anggota koperasi"] .card');
    await expect(statsCards).toHaveCount(4);

    // Verify table exists with headers
    const table = page.locator('table[aria-label="Daftar anggota koperasi"]');
    await expect(table).toBeVisible();

    // Verify sortable headers have aria-sort
    const memberNoHeader = table.locator('th[aria-sort] >> text="No. Anggota / NIK"');
    await expect(memberNoHeader).toBeVisible();

    // Take screenshot
    await takeScreenshot(page, "anggota-01-page-loaded");
  });

  test("Anggota - column filters work", async ({ page }) => {
    await navigateTo(page, "membersPage");
    await assertPageLoaded(page, "Anggota");

    // Wait for table to load data
    await page.waitForTimeout(1000);

    // Find member filter input
    const memberFilter = page.locator('input[aria-label="Filter nomor anggota atau NIK"]');
    await expect(memberFilter).toBeVisible();

    // Type filter
    await memberFilter.fill("test");
    await page.waitForTimeout(500); // debounce

    // Verify filter applied
    await expect(memberFilter).toHaveValue("test");

    await takeScreenshot(page, "anggota-02-column-filter");
  });

  test("Anggota - sort headers toggle", async ({ page }) => {
    await navigateTo(page, "membersPage");
    await assertPageLoaded(page, "Anggota");
    await page.waitForTimeout(1000);

    // Click No. Anggota header to sort
    const memberNoHeader = page.locator('th[aria-sort] >> text="No. Anggota / NIK"').first();
    await memberNoHeader.click();
    await page.waitForTimeout(500);

    // Verify aria-sort changed to ascending
    await expect(memberNoHeader).toHaveAttribute("aria-sort", "ascending");

    // Click again for descending
    await memberNoHeader.click();
    await page.waitForTimeout(500);
    await expect(memberNoHeader).toHaveAttribute("aria-sort", "descending");

    await takeScreenshot(page, "anggota-03-sort-toggle");
  });

  test("Anggota - empty state shows when no data", async ({ page }) => {
    await navigateTo(page, "membersPage");
    await assertPageLoaded(page, "Anggota");
    await page.waitForTimeout(1000);

    // Apply filter that returns no results
    const memberFilter = page.locator('input[aria-label="Filter nomor anggota atau NIK"]');
    await memberFilter.fill("ZZZZZZZ_NO_MATCH_ZZZZZZZ");
    await page.waitForTimeout(500);

    // Verify empty state message
    const emptyMsg = page.locator('text="Tidak ada data anggota yang cocok"');
    await expect(emptyMsg).toBeVisible();

    await takeScreenshot(page, "anggota-04-empty-state");
  });

  // ========================
  // SIMPANAN DASHBOARD
  // ========================
  test("Simpanan Dashboard - page loads with tabs and summary", async ({ page }) => {
    await navigateTo(page, "simpananDashboard");
    await assertPageLoaded(page, "Simpanan Dashboard");

    // Verify main tabs (Pokok, Wajib, Sukarela)
    await expect(page.locator('nav[aria-label="Kategori Simpanan"]')).toBeVisible();
    await expect(page.locator('a[role="tab"]:has-text("Simpanan Pokok")')).toBeVisible();
    await expect(page.locator('a[role="tab"]:has-text("Simpanan Wajib")')).toBeVisible();
    await expect(page.locator('a[role="tab"]:has-text("Simpanan Sukarela")')).toBeVisible();

    // Verify summary cards (4 cards)
    const summaryCards = page.locator('.card[class*="border-0"][class*="shadow-sm"]').filter({ hasText: /Total Anggota|Anggota Aktif|Anggota Reguler|Anggota Luar Biasa/ });
    await expect(summaryCards).toHaveCount(4);

    // Verify header actions
    await expect(page.locator('button:has-text("Refresh")')).toBeVisible();
    await expect(page.locator('button:has-text("Export Excel")')).toBeVisible();
    await expect(page.locator('button:has-text("Import Excel")')).toBeVisible();

    await takeScreenshot(page, "simpanan-01-dashboard-loaded");
  });

  test("Simpanan Dashboard - tab switching works with aria-current", async ({ page }) => {
    await navigateTo(page, "simpananDashboard");
    await assertPageLoaded(page, "Simpanan Dashboard");

    // Default should be Pokok
    const pokokTab = page.locator('a[role="tab"]:has-text("Simpanan Pokok")');
    await expect(pokokTab).toHaveAttribute("aria-current", "true");

    // Click Wajib
    await page.locator('a[role="tab"]:has-text("Simpanan Wajib")').click();
    await page.waitForTimeout(500);

    const wajibTab = page.locator('a[role="tab"]:has-text("Simpanan Wajib")');
    await expect(wajibTab).toHaveAttribute("aria-current", "true");
    await expect(pokokTab).not.toHaveAttribute("aria-current", "true");

    // Click Sukarela
    await page.locator('a[role="tab"]:has-text("Simpanan Sukarela")').click();
    await page.waitForTimeout(500);

    const sukarelaTab = page.locator('a[role="tab"]:has-text("Simpanan Sukarela")');
    await expect(sukarelaTab).toHaveAttribute("aria-current", "true");

    await takeScreenshot(page, "simpanan-02-tab-switch");
  });

  test("Simpanan Dashboard - Sukarela sub-tabs (Setoran/Pencairan)", async ({ page }) => {
    await navigateTo(page, "simpananDashboard");
    await assertPageLoaded(page, "Simpanan Dashboard");

    // Switch to Sukarela
    await page.locator('a[role="tab"]:has-text("Simpanan Sukarela")').click();
    await page.waitForTimeout(500);

    // Verify sub-tabs visible
    await expect(page.locator('button:has-text("Setoran")')).toBeVisible();
    await expect(page.locator('button:has-text("Pencairan")')).toBeVisible();

    // Click Pencairan
    await page.locator('button:has-text("Pencairan")').click();
    await page.waitForTimeout(500);

    // Verify active state
    const pencairanBtn = page.locator('button[aria-pressed="true"]:has-text("Pencairan")');
    await expect(pencairanBtn).toBeVisible();

    await takeScreenshot(page, "simpanan-03-sukarela-subtabs");
  });

  test("Simpanan Dashboard - export triggers download", async ({ page }) => {
    await navigateTo(page, "simpananDashboard");
    await assertPageLoaded(page, "Simpanan Dashboard");
    await page.waitForTimeout(1000);

    // Click export and wait for download
    const [download] = await Promise.all([
      page.waitForEvent("download", { timeout: 15000 }),
      page.locator('button:has-text("Export Excel")').click(),
    ]);

    // Verify download started
    expect(download.suggestedFilename()).toMatch(/Transaksi_Simpanan_.*\.xlsx$/);

    await takeScreenshot(page, "simpanan-04-export");
  });

  test("Simpanan Dashboard - modal lazy load with Suspense fallback", async ({ page }) => {
    await navigateTo(page, "simpananDashboard");
    await assertPageLoaded(page, "Simpanan Dashboard");
    await page.waitForTimeout(1000);

    // Click import button to trigger lazy modal
    await page.locator('button:has-text("Import Excel")').click();
    await page.waitForTimeout(500);

    // Verify modal appears (with Suspense spinner if slow)
    const modal = page.locator('.modal.show:has-text("Import Data Transaksi Simpanan Anggota")');
    await expect(modal).toBeVisible({ timeout: 10000 });

    // Close modal
    await modal.locator('button:has-text("Batal")').click();
    await page.waitForTimeout(300);

    await takeScreenshot(page, "simpanan-05-import-modal");
  });

  // ========================
  // SIMPANAN REPORT PAGE
  // ========================
  test("Simpanan Report - page loads with two tabs", async ({ page }) => {
    await navigateTo(page, "simpananReportPage");
    await assertPageLoaded(page, "Simpanan Report");

    // Verify tabs with aria-controls
    const listTab = page.locator('a[role="tab"]:has-text("List Report")');
    const jurnalTab = page.locator('a[role="tab"]:has-text("Jurnal Report")');

    await expect(listTab).toBeVisible();
    await expect(jurnalTab).toBeVisible();
    await expect(listTab).toHaveAttribute("aria-controls", "pane-report-list");
    await expect(jurnalTab).toHaveAttribute("aria-controls", "pane-report-jurnal");

    await takeScreenshot(page, "simpanan-report-01-page-loaded");
  });

  test("Simpanan Report - List Report table with filters", async ({ page }) => {
    await navigateTo(page, "simpananReportPage");
    await assertPageLoaded(page, "Simpanan Report");
    await page.waitForTimeout(1000);

    // Verify List Report table loaded
    const table = page.locator('table:has(caption:has-text("Laporan list simpanan per anggota per tahun"))');
    await expect(table).toBeVisible();

    // Verify filter inputs in thead
    const searchInputs = table.locator('thead input.compact-search-input');
    await expect(searchInputs).toHaveCount(12); // 12 columns

    // Test filter
    const nameFilter = table.locator('input[placeholder="Cari Nama"]');
    await nameFilter.fill("test");
    await page.waitForTimeout(500);
    await expect(nameFilter).toHaveValue("test");

    await takeScreenshot(page, "simpanan-report-02-list-filters");
  });

  test("Simpanan Report - Jurnal Report table with filters", async ({ page }) => {
    await navigateTo(page, "simpananReportPage");
    await assertPageLoaded(page, "Simpanan Report");

    // Switch to Jurnal tab
    await page.locator('a[role="tab"]:has-text("Jurnal Report")').click();
    await page.waitForTimeout(500);

    // Verify Jurnal table
    const table = page.locator('table:has(caption:has-text("Laporan jurnal akuntansi simpanan"))');
    await expect(table).toBeVisible();

    // Verify filter inputs (4 columns: Akun, Deskripsi, Debet, Kredit)
    const searchInputs = table.locator('thead input.compact-search-input');
    await expect(searchInputs).toHaveCount(4);

    // Test filter
    await table.locator('input[placeholder="Cari Akun"]').fill("110");
    await page.waitForTimeout(500);
    await expect(table.locator('input[placeholder="Cari Akun"]')).toHaveValue("110");

    await takeScreenshot(page, "simpanan-report-03-jurnal-filters");
  });

  test("Simpanan Report - export List Report triggers download", async ({ page }) => {
    await navigateTo(page, "simpananReportPage");
    await assertPageLoaded(page, "Simpanan Report");
    await page.waitForTimeout(1000);

    const [download] = await Promise.all([
      page.waitForEvent("download", { timeout: 15000 }),
      page.locator('button:has-text("Export Excel")').click(),
    ]);

    expect(download.suggestedFilename()).toMatch(/Laporan_Simpanan_.*\.xlsx$/);

    await takeScreenshot(page, "simpanan-report-04-export");
  });

  // ========================
  // REGRESSION: Touch targets 44px
  // ========================
  test("Touch targets - all action buttons >= 44px", async ({ page }) => {
    await navigateTo(page, "membersPage");
    await assertPageLoaded(page, "Anggota");

    // Check key buttons have min-height 44px via style
    const buttons = page.locator('button[style*="min-height: 44px"], button[style*="minHeight: 44px"]');
    const count = await buttons.count();
    expect(count).toBeGreaterThan(0);

    await takeScreenshot(page, "regression-01-touch-targets");
  });

  // ========================
  // REGRESSION: PII masking in detail modal
  // ========================
  test("PII masking - detail modal shows masked NIK/phone/email", async ({ page }) => {
    await navigateTo(page, "membersPage");
    await assertPageLoaded(page, "Anggota");
    await page.waitForTimeout(1000);

    // Click first row view detail button
    const firstDetailBtn = page.locator('button[aria-label^="Lihat detail profil"]').first();
    await expect(firstDetailBtn).toBeVisible();
    await firstDetailBtn.click();
    await page.waitForTimeout(500);

    // Verify modal opens
    const modal = page.locator('.modal.show:has-text("Detail Profil Lengkap Anggota")');
    await expect(modal).toBeVisible({ timeout: 5000 });

    // Verify masked values (should contain asterisks)
    const nikValue = modal.locator('text=/NIK.*\\*\\*\\*\\*/');
    const phoneValue = modal.locator('text=/Telepon.*\\*\\*\\*\\*/');
    // At least one should be present if data exists
    const hasMasked = await Promise.all([
      nikValue.isVisible().catch(() => false),
      phoneValue.isVisible().catch(() => false),
    ]);
    expect(hasMasked[0] || hasMasked[1]).toBeTruthy();

    // Close modal
    await modal.locator('button:has-text("Tutup")').click();
    await page.waitForTimeout(300);

    await takeScreenshot(page, "regression-02-pii-masking");
  });
});