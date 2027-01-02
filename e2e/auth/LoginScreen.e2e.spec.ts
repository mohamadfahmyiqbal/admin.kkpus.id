import { test, expect } from "@playwright/test";

test.describe.configure({ timeout: 120000 });

/** Login lives behind a page token; reach it the way a user does. */
const gotoLogin = async (page) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const skip = page.locator('[data-testid="splash-skip-btn"]');
  await skip.click({ timeout: 60000 });
  await page.locator('[data-testid="login-screen"]').waitFor({ timeout: 60000 });
};

test("admin login screen loads with correct structure", async ({ page }) => {
  await gotoLogin(page);
  await expect(page).toHaveTitle("Koperasi Backoffice");
  await expect(page.locator('[data-testid="login-screen"]')).toBeVisible({ timeout: 15000 });
  await expect(page.locator('[data-testid="email-input"]')).toBeVisible();
  await expect(page.locator('[data-testid="password-input"]')).toBeVisible();
  await expect(page.locator('[data-testid="submit-btn"]')).toBeVisible();
});

test("login card renders as the white surface with icons inside the fields", async ({ page }) => {
  await gotoLogin(page);

  const card = page.locator('[data-testid="login-card"]');
  await expect(card).toBeVisible({ timeout: 15000 });
  await expect(card).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expect(page.locator('[data-testid="forgot-link"]')).toBeVisible();

  const field = page.locator(".pbs-input-field").first();
  const icon = page.locator(".pbs-input-icon").first();
  const fieldBox = await field.boundingBox();
  const iconBox = await icon.boundingBox();
  expect(iconBox!.x).toBeGreaterThan(fieldBox!.x);
  expect(iconBox!.x + iconBox!.width).toBeLessThan(fieldBox!.x + fieldBox!.width);

  const submit = page.locator('[data-testid="submit-btn"]');
  await expect(submit).toHaveCSS("background-color", "rgb(0, 31, 63)");
  const submitBox = await submit.boundingBox();
  const cardBox = await card.boundingBox();
  expect(submitBox!.height).toBeGreaterThanOrEqual(44);
  expect(submitBox!.width).toBeGreaterThan(cardBox!.width - 80);
});

test("server error alert is a sized, legible surface", async ({ page }) => {
  await gotoLogin(page);

  await page.locator('[data-testid="password-input"]').fill("salahsekalipanjang");
  await page.locator('[data-testid="submit-btn"]').click();

  const alert = page.locator('[data-testid="server-error"]');
  await expect(alert).toBeVisible({ timeout: 30000 });

  const icon = alert.locator("svg");
  await expect(icon).toBeVisible();
  const iconBox = await icon.boundingBox();
  expect(iconBox!.width).toBeGreaterThanOrEqual(16);
  expect(iconBox!.height).toBeGreaterThanOrEqual(16);

  // Icon must not be squeezed by the flex row it sits in.
  const alertBox = await alert.boundingBox();
  expect(iconBox!.height).toBeLessThan(alertBox!.height);

  const benefit = page.locator(".pbs-benefit-card").first();
  await expect(benefit).toHaveCSS("border-left-color", "rgb(96, 165, 250)");

  await page.locator('[data-testid="login-card"]').screenshot({ path: "e2e/auth/result/login-card-error-state.png" });
});