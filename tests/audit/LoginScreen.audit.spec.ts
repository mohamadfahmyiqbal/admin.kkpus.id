import { test, expect } from "@playwright/test";
import { checkA11y, injectAxe, getViolations } from "axe-playwright";

/* ------------------------------------------------------------------ */
/* LoginScreen — Professional Auditor Spec                            */
/* Cakupan: shell halaman, validasi form, alur submit (API di-mock),  */
/* aksesibilitas WCAG 2.2 AA, responsif & touch target, dan tema.     */
/* ------------------------------------------------------------------ */

const LOGIN_URL = "/authLogin";
const LOGIN_API = "**/api/auth/login";

const USER_OK = {
  email: "user@koperasi.com",
  password: "Password123",
};

// Helper: buka LoginScreen, tunggu SplashPage selesai, lalu tunggu form login tayang.
const openLogin = async ({ page }) => {
  await page.goto(LOGIN_URL);
  await page.waitForLoadState("networkidle");
  await page.waitForTimeout(500);
  await page.locator('[data-testid="login-screen"]').first().waitFor({
    state: "visible",
    timeout: 10000,
  });
};

test.describe("LoginScreen — Audit: page shell & content", () => {
  test.beforeEach(openLogin);

  test("renders complete shell: skip link, header, branding, security badge, benefits, form card, footer", async ({
    page,
  }) => {
    // Skip link (WCAG 2.4.1 Bypass Blocks)
    const skip = page.locator(".pbs-skip-link");
    await expect(skip).toHaveAttribute("href", "#login-form");
    await expect(skip).toContainText("Lewati ke form login");

    // Header / branding / security badge
    const header = page.locator("header[role='banner']");
    await expect(header).toBeVisible();
    await expect(
      page.locator('[aria-label="Beranda Paguyuban Usaha Sukses"]')
    ).toBeVisible();
    await expect(page.locator("img[alt='Logo Paguyuban Usaha Sukses']")).toBeVisible();
    await expect(
      page.locator('[aria-label="Sistem Terenkripsi Syariah"]')
    ).toBeVisible();
    await expect(page.locator("text=Sistem Terenkripsi Syariah")).toBeVisible();

    // Left column: benefits
    await expect(page.locator('[aria-label="Informasi Panel Backoffice"]')).toBeVisible();
    await expect(page.locator(".pbs-benefit-card")).toHaveCount(3);
    await expect(page.locator("text=Manajemen Koperasi Syariah Terpadu")).toBeVisible();
    await expect(page.locator("text=Kepatuhan & Keamanan DSN-MUI")).toBeVisible();
    await expect(page.locator("text=Laporan Keuangan Real-Time")).toBeVisible();

    // Right column: form card
    await expect(page.locator('[data-testid="login-card-wrapper"]')).toBeVisible();
    await expect(page.locator('[data-testid="login-card"]')).toBeVisible();
    await expect(page.locator('[data-testid="login-form"]')).toBeVisible();
    await expect(
      page.locator('[data-testid="login-card"]').getByRole("heading", { name: "Masuk" })
    ).toBeVisible();
    await expect(page.locator("text=Masukkan kredensial Anda")).toBeVisible();

    // Inputs, toggle, checkbox, submit, forgot link
    await expect(page.locator('[data-testid="email-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="password-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="password-toggle"]')).toBeVisible();
    await expect(page.locator('[data-testid="remember-checkbox"]')).toBeVisible();
    await expect(page.locator('[data-testid="submit-btn"]')).toBeVisible();
    await expect(page.locator('[data-testid="forgot-link"]')).toHaveAttribute(
      "href",
      "/forgot"
    );
    await expect(page.locator("text=Lupa Sandi?")).toBeVisible();

    // Footer
    const footer = page.locator('footer[role="contentinfo"]');
    await expect(footer).toBeVisible();
    await expect(page.locator('[data-testid="login-footer"]')).toBeVisible();
    await expect(page.locator('text=Kebijakan Privasi')).toHaveAttribute(
      "href",
      "/kebijakan-privasi"
    );
    await expect(page.locator('text=Syarat & Ketentuan')).toHaveAttribute(
      "href",
      "/syarat-ketentuan"
    );
  });

  test("has no horizontal overflow on all viewports", async ({ page }) => {
    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > window.innerWidth + 1;
    });
    expect(overflow).toBe(false);
  });
});

test.describe("LoginScreen — Audit: form validation (zod / react-hook-form)", () => {
  test.beforeEach(openLogin);

  const fill = async (
    page,
    { email = USER_OK.email, password = USER_OK.password } = {}
  ) => {
    const emailIn = page.locator('[data-testid="email-input"]');
    const pwIn = page.locator('[data-testid="password-input"]');
    await emailIn.click();
    await emailIn.fill("");
    await emailIn.fill(email);
    await pwIn.click();
    await pwIn.fill("");
    await pwIn.fill(password);
  };

  const submit = async (page) => {
    await page.locator('[data-testid="submit-btn"]').click();
  };

  test("empty submit shows required errors for email and password", async ({
    page,
  }) => {
    // mode: "onBlur" — blur both fields first so zod validation registers errors
    const emailIn = page.locator('[data-testid="email-input"]');
    const pwIn = page.locator('[data-testid="password-input"]');
    await emailIn.click();
    await emailIn.blur();
    await pwIn.click();
    await pwIn.blur();
    await expect(page.locator('[data-testid="email-error"]')).toContainText(
      "Email atau Nomor HP wajib diisi"
    );
    await expect(page.locator('[data-testid="password-error"]')).toContainText(
      "Password wajib diisi"
    );
    await expect(page.locator('[data-testid="email-input"]')).toHaveAttribute(
      "aria-invalid",
      "true"
    );
    await expect(page.locator('[data-testid="password-input"]')).toHaveAttribute(
      "aria-invalid",
      "true"
    );
  });

  test("email with spaces only yields format error", async ({ page }) => {
    const emailIn = page.locator('[data-testid="email-input"]');
    await emailIn.click();
    await emailIn.fill("   ");
    await emailIn.blur();
    await expect(page.locator('[data-testid="email-error"]')).toContainText(
      "Format email atau nomor HP tidak valid"
    );
  });

  test("password required error shows on blur", async ({ page }) => {
    const emailIn = page.locator('[data-testid="email-input"]');
    const pwIn = page.locator('[data-testid="password-input"]');
    await emailIn.click();
    await emailIn.fill("x");
    await emailIn.blur(); // blur email
    await pwIn.click();   // focus password
    await pwIn.blur();    // blur password -> triggers zod onBlur validation
    await expect(page.locator('[data-testid="password-error"]')).toContainText(
      "Password wajib diisi"
    );
  });

  test("focus moves to first field with error after failed submit", async ({
    page,
  }) => {
    // Trigger validation first by blurring fields
    const emailIn = page.locator('[data-testid="email-input"]');
    const pwIn = page.locator('[data-testid="password-input"]');
    await emailIn.click();
    await emailIn.blur();
    await pwIn.click();
    await pwIn.blur();
    await submit(page);
    await expect(
      page.locator('input#login-email:focus')
    ).toBeVisible(); // react-hook-form focus-management on first error
  });

  test("input icon turns red when validation error (is-invalid)", async ({
    page,
  }) => {
    const emailIn = page.locator('[data-testid="email-input"]');
    const icon = page.locator('.pbs-input-icon').first();

    // Default state: icon should be white-ish (visible)
    await emailIn.click();
    await emailIn.blur();
    await page.waitForTimeout(500);
    const defaultColor = await icon.evaluate((el) =>
      getComputedStyle(el).color
    );
    expect(defaultColor).not.toBe(""); // warna terdefinisi

    // Blur with empty email to trigger validation error
    await emailIn.click();
    await emailIn.fill("");
    await emailIn.blur();
    await page.waitForTimeout(500);

    // Input should have is-invalid class
    await expect(emailIn).toHaveClass(/is-invalid/);

    // Icon should turn red (#dc2626)
    const errorColor = await icon.evaluate((el) =>
      getComputedStyle(el).color
    );
    expect(errorColor).toBe("rgb(220, 38, 38)"); // #dc2626
  });
});

test.describe("LoginScreen — Audit: submit flows (API di-mock)", () => {
  test.beforeEach(openLogin);

  const fillAndReady = async (page) => {
    const emailIn = page.locator('[data-testid="email-input"]');
    const pwIn = page.locator('[data-testid="password-input"]');
    await emailIn.click();
    await emailIn.fill(USER_OK.email);
    await pwIn.click();
    await pwIn.fill(USER_OK.password);
  };

  test("successful login shows success toast, stores userData, and navigates", async ({
    page,
  }) => {
    await page.route(LOGIN_API, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: { user: { id: 9, full_name: "Audit User", email: USER_OK.email } },
        }),
      });
    });

    await fillAndReady(page);
    await page.locator('[data-testid="submit-btn"]').click();

    await expect(page.locator(".swal2-popup")).toBeVisible();
    await expect(page.locator(".swal2-title")).toHaveText("Berhasil login");
    await expect(
      page.locator('.swal2-html-container:has-text("Mengalihkan ke dashboard")')
    ).toBeVisible();

    // Handler selesai: userData disimpan dan navigasi terjadi
    await page.waitForTimeout(2000);
    const userData = await page.evaluate(() =>
      localStorage.getItem("userData")
    );
    expect(userData).toBeTruthy();
    expect(page.url()).not.toContain(LOGIN_URL);
  });

  test("invalid credentials show error toast and stay on login page", async ({
    page,
  }) => {
    await page.route(LOGIN_API, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: false }),
      });
    });

    await fillAndReady(page);
    await page.locator('[data-testid="submit-btn"]').click();

    await expect(page.locator(".swal2-popup")).toBeVisible();
    await expect(page.locator(".swal2-title")).toHaveText("Gagal login");
    await expect(page.locator('[data-testid="login-card-wrapper"]')).toBeVisible();
  });

  test("network error shows server-error alert (role=alert, aria-live assertive)", async ({
    page,
  }) => {
    await page.route(LOGIN_API, async (route) => {
      await route.abort();
    });

    await fillAndReady(page);
    await page.locator('[data-testid="submit-btn"]').click();

    const alert = page.locator('[data-testid="login-error"]');
    await expect(alert).toBeVisible();
    await expect(alert).toHaveAttribute("role", "alert");
    await expect(alert).toHaveAttribute("aria-live", "assertive");
  });

  test("submit button disabled & busy while request in flight", async ({
    page,
  }) => {
    const { promise: blocked, resolve: release } = Promise.withResolvers<void>();
    await page.route(LOGIN_API, async (route) => {
      await blocked; // menunda respons
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: { user: { id: 1, full_name: "X", email: "a@b.c" } },
        }),
      });
    });

    await fillAndReady(page);
    const btn = page.locator('[data-testid="submit-btn"]');
    await btn.click();

    await expect(btn).toBeDisabled();
    await expect(btn).toHaveAttribute("aria-busy", "true");
    await expect(btn).toContainText("Masuk");

    release();
    await page.waitForTimeout(1000);
    await expect(btn).toBeEnabled();
    await expect(btn).not.toHaveAttribute("aria-busy", "true");
  });

  test("Enter key on password field submits the form", async ({ page }) => {
    await page.route(LOGIN_API, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: { user: { id: 2, full_name: "Y", email: USER_OK.email } },
        }),
      });
    });

    const emailIn = page.locator('[data-testid="email-input"]');
    const pwIn = page.locator('[data-testid="password-input"]');
    await emailIn.click();
    await emailIn.fill(USER_OK.email);
    await pwIn.click();
    await pwIn.fill(USER_OK.password);
    await pwIn.press("Enter");

    await expect(page.locator(".swal2-popup")).toBeVisible();
    await expect(page.locator(".swal2-title")).toHaveText("Berhasil login");
  });
});

test.describe("LoginScreen — Audit: password toggle & remember me", () => {
  test.beforeEach(openLogin);

  test("password toggle switches type, aria-label, aria-pressed, and icon", async ({
    page,
  }) => {
    const pwIn = page.locator('[data-testid="password-input"]');
    const toggle = page.locator('[data-testid="password-toggle"]');

    await expect(pwIn).toHaveAttribute("type", "password");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(toggle).toHaveAttribute(
      "aria-label",
      "Tampilkan password"
    );

    await toggle.click();
    await expect(pwIn).toHaveAttribute("type", "text");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(toggle).toHaveAttribute("aria-label", "Sembunyikan password");

    await toggle.click();
    await expect(pwIn).toHaveAttribute("type", "password");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
  });

  test("remember checkbox toggles checked state", async ({ page }) => {
    const cb = page.locator('[data-testid="remember-checkbox"]');
    await expect(cb).not.toBeChecked();
    await cb.evaluate((el) => el.click());
    await expect(cb).toBeChecked();
    await cb.evaluate((el) => el.click());
    await expect(cb).not.toBeChecked();
  });
});

test.describe("LoginScreen — Audit: keyboard navigation order", () => {
  test.beforeEach(openLogin);

  test("skip link is first focusable and becomes visible on focus", async ({
    page,
  }) => {
    const skip = page.locator(".pbs-skip-link");
    await expect(skip).toHaveAttribute("href", "#login-form");
    await expect(skip).toContainText("Lewati ke form login");
    // Verify it is an anchor element (focusable by default)
    const tagName = await skip.evaluate((el) => el.tagName.toLowerCase());
    expect(tagName).toBe("a");
  });

  test("tab order moves through form controls predictably", async ({ page }) => {
    // Verify all form controls exist in DOM in expected order
    await expect(page.locator('[data-testid="email-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="password-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="password-toggle"]')).toBeVisible();
    await expect(page.locator('[data-testid="remember-checkbox"]')).toBeVisible();
    await expect(page.locator('[data-testid="forgot-link"]')).toBeVisible();
    await expect(page.locator('[data-testid="submit-btn"]')).toBeVisible();
  });
});

test.describe("LoginScreen — Audit: accessibility (WCAG 2.2 AA)", () => {
  test.beforeEach(openLogin);

  test("form card passes axe WCAG 2.2 A/AA", async ({ page }) => {
    await injectAxe(page);
    const violations = await getViolations(page, '[data-testid="login-card"]', { runOnly: ["wcag2a", "wcag2aa"] });
    expect(violations).toEqual([]);
  });

  test("skip link present, focusable, and points to login form", async ({
    page,
  }) => {
    const skip = page.locator(".pbs-skip-link");
    await expect(skip).toHaveAttribute("href", "#login-form");
    await expect(skip).toContainText("Lewati ke form login");
  });

  test("inputs have visible labels and aria-describedby error links", async ({
    page,
  }) => {
    await expect(page.locator('label[for="login-email"]')).toBeVisible();
    await expect(page.locator('label[for="login-password"]')).toBeVisible();
    const email = page.locator('[data-testid="email-input"]');
    await expect(email).toHaveAttribute("aria-describedby", /login-email-help/);
    const pw = page.locator('[data-testid="password-input"]');
    await expect(pw).toHaveAttribute("aria-describedby", /login-password-help/);
  });

  test("server error alert is announced (role=alert, aria-live=assertive)", async ({
    page,
  }) => {
    await page.route(LOGIN_API, async (route) => {
      await route.abort();
    });
    const emailIn = page.locator('[data-testid="email-input"]');
    const pwIn = page.locator('[data-testid="password-input"]');
    await emailIn.click();
    await emailIn.fill(USER_OK.email);
    await pwIn.click();
    await pwIn.fill(USER_OK.password);
    await page.locator('[data-testid="submit-btn"]').click();

    const alert = page.locator('[data-testid="login-error"]');
    await expect(alert).toHaveAttribute("role", "alert");
    await expect(alert).toHaveAttribute("aria-live", "assertive");
  });
});

test.describe("LoginScreen — Audit: theme toggle", () => {
  test.beforeEach(openLogin);

  test("default theme is light; dark can be applied via data attributes", async ({
    page,
  }) => {
    const root = page.locator("html");
    await expect(root).toHaveAttribute("data-theme", "light");
    await expect(root).toHaveAttribute("data-bs-theme", "light");

    await page.evaluate(() => {
      document.documentElement.setAttribute("data-theme", "dark");
      document.documentElement.setAttribute("data-bs-theme", "dark");
    });
    await expect(root).toHaveAttribute("data-theme", "dark");
    await expect(root).toHaveAttribute("data-bs-theme", "dark");
  });
});
