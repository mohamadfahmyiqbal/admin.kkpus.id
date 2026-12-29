import { test, expect } from '@playwright/test';
import { injectAxe, checkA11y } from 'axe-playwright';

test.describe('SplashPage', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Wait for the splash content container to be visible (indicates loading state)
    await expect(page.locator('.splashx-content')).toBeVisible({ timeout: 15000 });
  });

  test('shows initial loading message', async ({ page }) => {
    await expect(page.getByText('Memuat sistem perbendaharaan syariah...')).toBeVisible({ timeout: 10000 });
  });

  test('cycles through loading messages', async ({ page }) => {
    await expect(page.getByText('Memuat sistem perbendaharaan syariah...')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('Memverifikasi protokol kepatuhan DSN-MUI...')).toBeVisible({ timeout: 5000 });
  });

  test('skip button navigates to login page', async ({ page }) => {
    await expect(page.locator('[data-testid="splash-skip-btn"]')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('[data-testid="splash-skip-btn"]')).toBeEnabled({ timeout: 5000 });
    await page.click('[data-testid="splash-skip-btn"]');
    await expect(page).not.toHaveURL('/', { timeout: 10000 });
  });

  test('pause button toggles aria-pressed', async ({ page }) => {
    await expect(page.locator('[data-testid="splash-pause-btn"]')).toBeVisible({ timeout: 10000 });
    await expect(page.locator('[data-testid="splash-pause-btn"]')).toBeEnabled({ timeout: 5000 });
    await page.click('[data-testid="splash-pause-btn"]');
    await expect(page.locator('[data-testid="splash-pause-btn"]')).toHaveAttribute('aria-pressed', 'true', { timeout: 5000 });
    await expect(page.getByRole('button', { name: 'Lanjutkan animasi' })).toBeVisible({ timeout: 5000 });
  });

  // --- Missing coverage added below ---

  test('has no critical accessibility violations (WCAG 2.2 AA)', async ({ page }) => {
    await injectAxe(page);
    await checkA11y(page, null, {
      runOnly: ['wcag2a', 'wcag2aa', 'wcag22aa'],
      includedImpacts: ['critical', 'serious'],
    });
  });

  test('auto-redirects after SPLASH_REDIRECT_MS (6000 ms) when not paused', async ({ page }) => {
    // beforeEach already waited for splash to be visible; now wait for it to disappear.
    // SPLASH_REDIRECT_MS = 6000 ms; give some margin.
    await expect(page.locator('.splashx-content')).toBeHidden({ timeout: 8000 });
  });

  test('shows fallback logo text when logo image fails to load', async ({ page }) => {
    // Abort the logo request so onError fires and the fallback branch renders.
    await page.route('**/assets/icons/PUSlogo.png', (route) => route.abort());
    await page.goto('/');
    await expect(page.locator('.splashx-logo-fallback')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('Logo Paguyuban Usaha Sukses gagal dimuat')).toBeVisible({ timeout: 5000 });
  });
});