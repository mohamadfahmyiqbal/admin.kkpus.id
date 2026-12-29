import { test, expect } from '@playwright/test';

test.describe('Layout E2E Validation (Desktop >= 1024px)', () => {
  test.beforeEach(async ({ browser }) => {
    this.context = await browser.newContext();
    await this.context.setViewportSize({ width: 1280, height: 1080 });
  });

  test('desktop: layout loads with all required elements', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('[data-testid="layout-wrapper"]')).toBeVisible();
    await expect(page.locator('[data-testid="page-wrapper"]')).toBeVisible();
    await expect(page.locator('[data-testid="main-content"]')).toBeVisible();
    await expect(page.locator('[data-testid="breadcrumb"]')).toBeVisible();
    await expect(page.locator('[data-testid="page-title"]')).toBeVisible();
    await expect(page.locator('[data-testid="layout-footer"]')).toBeVisible();
  });

  test('desktop: sidebar toggle hidden on desktop', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.locator('[data-testid="sidebar-toggle"]')).toBeHidden();
  });

  test('desktop: sidebar backdrop hidden', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.locator('.sidebar-backdrop')).toBeHidden();
  });

  test('desktop: breadcrumb shows Dashboard only', async ({ page }) => {
    await page.goto('/dashboard');
    const breadcrumb = page.locator('[data-testid="breadcrumb"]');
    await expect(breadcrumb).toBeVisible();
    const items = breadcrumb.locator('text=Dashboard');
    await expect(items).toHaveCount(1);
  });

  test('desktop: footer links present and clickable', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.locator('[data-testid="footer-help"]')).toBeVisible();
    await expect(page.locator('[data-testid="footer-privacy"]')).toBeVisible();
    await expect(page.locator('[data-testid="footer-terms"]')).toBeVisible();
    await page.click('[data-testid="footer-help"]');
    await expect(page).toHaveURL('/help');
  });

  test('desktop: footer copyright present', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.locator('text=© 2025 Paguyukan Usaha Sukces (kkpus.id)')).toBeVisible();
  });
});

test.describe('Layout E2E Validation (Tablet 768-1023px)', () => {
  test.beforeEach(async ({ context }) => {
    await context.setViewportSize({ width: 768, height: 1080 });
  });

  test('tablet: sidebar backdrop visible', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.locator('.sidebar-backdrop')).toBeVisible();
    await expect(page.locator('.sidebar-backdrop')).toHaveAttribute('aria-label', 'Tutup sidebar');
  });

  test('tablet: sidebar toggle visible', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.locator('[data-testid="sidebar-toggle"]')).toBeVisible();
  });

  test('tablet: clicking toggle shows backdrop', async ({ page }) => {
    await page.goto('/dashboard');
    await page.click('[data-testid="sidebar-toggle"]');
    await expect(page.locator('.sidebar-backdrop')).toBeVisible();
  });

  test('tablet: clicking backdrop closes sidebar', async ({ page }) => {
    await page.goto('/dashboard');
    await page.click('[data-testid="sidebar-toggle"]');
    await page.click('.sidebar-backdrop');
    await expect(page.locator('.sidebar-backdrop')).toBeHidden();
  });
});

test.describe('Layout E2E Validation (Mobile < 768px)', () => {
  test.beforeEach(async ({ context }) => {
    await context.setViewportSize({ width: 375, height: 667 });
  });

  test('mobile: sidebar backdrop visible', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.locator('.sidebar-backdrop')).toBeVisible();
    await expect(page.locator('.sidebar-backdrop')).toHaveAttribute('aria-label', 'Tutup sidebar');
  });

  test('mobile: sidebar toggle visible', async ({ page }) => {
    await page.goto('/dashboard');
    await expect(page.locator('[data-testid="sidebar-toggle"]')).toBeVisible();
  });

  test('mobile: clicking toggle shows backdrop', async ({ page }) => {
    await page.goto('/dashboard');
    await page.click('[data-testid="sidebar-toggle"]');
    await expect(page.locator('.sidebar-backdrop')).toBeVisible();
  });

  test('mobile: clicking backdrop closes sidebar', async ({ page }) => {
    await page.goto('/dashboard');
    await page.click('[data-testid="sidebar-toggle"]');
    await page.click('.sidebar-backdrop');
    await expect(page.locator('.sidebar-backdrop')).toBeHidden();
  });

  test('mobile: skip link focuses main content', async ({ page }) => {
    await page.goto('/dashboard');
    await page.click('[data-testid="skip-link"]');
    await expect(page.locator('[data-testid="main-content"]')).toBeFocused();
  });
});