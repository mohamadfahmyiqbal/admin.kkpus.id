/**
 * E2E Test Helpers — @admin.kkpus.id
 *
 * Replicates the route-token (unsigned JWT) encoding used by
 * src/utils/helpers/index.js (jwtEncode) so tests can navigate to any
 * page via `http://localhost:3001/{routeToken}`.
 *
 * Perbedaan utama vs @kkpusid:
 * - Protected route dicek via localStorage "userData" (bukan "token").
 * - Login admin memakai endpoint /auth/accountLogin yang sama, tetapi
 *   menyimpan token + userData.
 */

import fs from "fs";
import path from "path";
import { test } from "@playwright/test";

export const BASE_URL = process.env.BASE_URL || "http://localhost:3001";
export const API_BASE = process.env.VITE_API_BASE_URL || "http://localhost:3000/api";
export const SCREENSHOT_DIR = "e2e/screenshots";
export const AUTH_STATE_FILE = "e2e/.auth-state.json";

const JWT_HEADER = { alg: "none", typ: "JWT", ver: "1.0" };
const TTL_MS = 24 * 60 * 60 * 1000; // 24 jam

function encodeBase64URL(obj) {
  const jsonString = JSON.stringify(obj);
  const uriEncoded = encodeURIComponent(jsonString);
  const base64 = Buffer.from(uriEncoded, "utf8").toString("base64");
  return base64.replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

export function jwtEncodePage(payload, options = {}) {
  const enhanced = {
    ...payload,
    _v: "1.0",
    _ts: Date.now(),
    _exp: options.expiresIn ? Date.now() + options.expiresIn : Date.now() + TTL_MS,
    _src: options.source || "e2e",
  };
  return `${encodeBase64URL(JWT_HEADER)}.${encodeBase64URL(enhanced)}.`;
}

/**
 * Wait for page to be fully ready: network idle + loading skeletons gone.
 */
export async function waitForPageReady(page, timeoutMs = 30000) {
  try {
    await page.waitForLoadState("networkidle", { timeout: 8000 });
  } catch {
    // networkidle kadang timeout karena socket polling, lanjutkan saja
  }

  const skeleton = page.locator(".DashboardSkeleton, .skeleton, [class*='skeleton'], .animate-pulse");
  try {
    await skeleton.waitFor({ state: "hidden", timeout: 5000 });
  } catch {
    // Tidak ada skeleton, lanjutkan
  }

  await page.waitForTimeout(500);
}

/**
 * Navigasi ke halaman dan tunggu hingga siap untuk screenshot.
 */
export function navigateTo(page, pageName, extra = {}, waitMs = 2000) {
  const token = jwtEncodePage({ page: pageName, ...extra });
  const url = `${BASE_URL}/${token}`;
  return page.goto(url, { waitUntil: "domcontentloaded", timeout: 20000 }).then(async () => {
    await waitForPageReady(page);
    if (waitMs > 0) return page.waitForTimeout(waitMs);
  });
}

function getScreenshotFolder(name) {
  try {
    const file = test.info().file || "";
    const m = file.match(/modules[\\/]([^/\\]+)[\\/]/);
    if (m) return m[1];
  } catch {
    // Di luar konteks test
  }

  if (name.startsWith("awf-")) {
    return "admin-workflow";
  }

  if (name.includes("login") || name.startsWith("public-authLogin")) {
    return "03-login";
  }
  if (name.includes("dashboard")) return "05-dashboard";
  if (name.includes("members") || name.includes("anggota")) return "anggota";
  if (name.includes("simpanan")) return "simpanan";
  if (name.includes("jual") || name.includes("beli")) return "jual-beli";
  if (name.includes("pinjaman")) return "pinjaman";
  if (name.includes("arisan")) return "arisan";
  if (name.includes("tabungan")) return "tabungan";
  if (name.includes("investasi") || name.includes("sukuk") || name.includes("pendanaan")) return "investasi";
  if (name.includes("training")) return "training";
  if (name.includes("config") || name.includes("konfigurasi")) return "konfigurasi";
  if (name.includes("report") || name.includes("laporan")) return "laporan";
  if (name.includes("logout")) return "logout";

  return "admin";
}

/**
 * Take a full-page screenshot and save to e2e/screenshots/<folder>/<name>.png
 */
export async function takeScreenshot(page, name) {
  const folder = getScreenshotFolder(name);
  const dir = `${SCREENSHOT_DIR}/${folder}`;
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  await waitForPageReady(page);
  const path = `${dir}/${name}.png`;
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(200);
  await page.screenshot({ path, fullPage: true });
  console.log(`[SCREENSHOT] ${path}`);
  return path;
}

/**
 * Wait until admin auth is present in localStorage.
 * Admin protected routes check "userData" key.
 */
export async function waitForAdminAuth(page, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const userData = await page.evaluate(() => localStorage.getItem("userData"));
    if (userData) return userData;
    await page.waitForTimeout(1000);
  }
  throw new Error(`Timeout ${timeoutMs}ms exceeded waiting for admin userData`);
}

/**
 * Login admin via API and inject token + userData into localStorage.
 *
 * CATATAN: Admin memakai cookie HttpOnly (withCredentials) untuk otentikasi
 * API, BUKAN localStorage token. `page.request` berbagi cookie dengan browser
 * context, sehingga Set-Cookie dari endpoint login tersimpan otomatis.
 * Protected route tetap butuh localStorage.userData (diisi dari body.data.user).
 *
 * Returns { success, token, user }.
 */
export async function apiLogin(page, email, password) {
  try {
    const response = await page.request.post(`${API_BASE}/auth/accountLogin`, {
      data: { emailHp: email, password: password },
      timeout: 15000,
    });
    const body = await response.json();
    if (body?.data?.token || body?.data?.user) {
      const user = body.data.user || { _e2e: true, email };
      await page.addInitScript(({ u }) => {
        localStorage.setItem("userData", JSON.stringify(u));
      }, { u: user });
      // Cookie HttpOnly sudah tersimpan di context oleh page.request.
      console.log(`[LOGIN API] Berhasil login sebagai ${email}`);
      return { success: true, token: body.data.token, user };
    }
    console.log(`[LOGIN API] Gagal: ${body?.message || "user tidak ditemukan"}`);
    return { success: false };
  } catch (err) {
    console.log(`[LOGIN API] Error: ${err.message}`);
    return { success: false };
  }
}

/**
 * Login admin via UI form (LoginPage).
 * Returns true if auth was set.
 */
export async function attemptLogin(page, email, password) {
  await navigateTo(page, "authLogin", {}, 1000);

  const emailField = page.locator("#emailHp, input[name='emailHp'], input[placeholder*='Email' i], input[type='email']");
  const pwField = page.locator("#password, input[name='password'], input[type='password']");
  const submitBtn = page.locator("button[type='submit'], button:has-text('Masuk'), button:has-text('Login')");

  await emailField.waitFor({ state: "visible", timeout: 5000 });
  await emailField.fill(email);
  await pwField.fill(password);
  await submitBtn.click();

  try {
    await waitForAdminAuth(page, 15000);
    console.log(`[LOGIN] Berhasil login sebagai ${email}`);
    return true;
  } catch (err) {
    console.log(`[LOGIN] Gagal login via UI: ${err.message}`);
    return false;
  }
}

/**
 * Clear auth-related localStorage so tests start from anonymous state.
 */
export async function clearAuth(page) {
  await page.goto(BASE_URL, { waitUntil: "domcontentloaded" });
  await page.evaluate(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("userData");
    sessionStorage.clear();
  });
}

/**
 * Inject auth token + userData then navigate to target page.
 */
export async function navigateWithAuth(page, pageName, extra = {}, waitMs = 2000, token = null, user = null) {
  if (!token) {
    throw new Error("No auth token provided to navigateWithAuth");
  }

  await page.addInitScript(({ t, u }) => {
    localStorage.setItem("token", t);
    localStorage.setItem("userData", JSON.stringify(u || { _e2e: true }));
  }, { t: token, u: user });

  await navigateTo(page, pageName, extra, waitMs);
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
}

/**
 * Wait for page body to have non-empty content (guard against blank/redirect).
 */
export async function assertPageLoaded(page, label) {
  const body = await page.locator("body").innerText();
  if (!body || body.length === 0) {
    throw new Error(`Page "${label}" appears blank / redirected unexpectedly`);
  }
  return body;
}