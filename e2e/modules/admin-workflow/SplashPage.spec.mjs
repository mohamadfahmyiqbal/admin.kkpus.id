import { test, expect } from '@playwright/test';

test.describe('SplashPage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for the splash content container to be visible (indicates loading state)
    await expect(page.locator('.splashx-loading-container')).toBeVisible({ timeout: 15000 });
  });

  test('shows initial loading message', async ({ page }) => {
    // Wait for the first loading message to be visible
    await expect(page.getByText('Memuat pengalaman terbaik...')).toBeVisible({ timeout: 10000 });
  });

  test('cycles through loading messages', async ({ page }) => {
    // Wait for the first loading message to be visible
    await expect(page.getByText('Memuat pengalaman terbaik...')).toBeVisible({ timeout: 5000 });
    // Then wait for the second message
    await expect(page.getByText('Menyiapkan antarmuka syariah...')).toBeVisible({ timeout: 5000 });
  });

  test('skip button navigates to login page', async ({ page }) => {
    // Wait for the skip button to be visible and enabled
    await expect(page.locator('button.splashx-skip-btn')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('button.splashx-skip-btn')).toBeEnabled({ timeout: 5000 });
    await page.click('button.splashx-skip-btn');
    await expect(page).toHaveURL('/authLogin', { timeout: 10000 });
  });

  test('pause button toggles aria-pressed', async ({ page }) => {
    // Wait for the pause button to be visible and enabled
    await expect(page.locator('button.splashx-control-btn')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('button.splashx-control-btn')).toBeEnabled({ timeout: 5000 });
    await page.click('button.splashx-control-btn');
    await expect(page.getByRole('button', { name: 'Lanjutkan' })).toHaveAttribute('aria-pressed', 'true', { timeout: 5000 });
  });
});