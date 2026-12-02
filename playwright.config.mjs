import { defineConfig } from "@playwright/test";

// ── Environment ──
const BASE_URL = process.env.BASE_URL || "http://localhost:3001";
const API_BASE_URL = process.env.VITE_API_BASE_URL || "http://localhost:3000/api";

// ── Test Credentials (admin roles) ──
const TEST_EMAIL = process.env.TEST_EMAIL || "pengawas@kkpus.id";
const TEST_PASSWORD = process.env.TEST_PASSWORD || "KKPUS2026!";

// ── Screenshot Output ──
const SCREENSHOT_DIR = "e2e/screenshots";

// ── Public Pages (No Auth Required) ──
const PUBLIC_PAGES = [
  { name: "globalSplash", label: "Splash Screen", wait: 1200 },
  { name: "authLogin", label: "Login Page", wait: 1500 },
];

// ── Protected Pages (Auth Required) ──
const PROTECTED_PAGES = [
  { name: "dashboard", label: "Dashboard", wait: 2500 },
  { name: "membersPage", label: "Anggota", wait: 2000 },
  { name: "simpananDashboard", label: "Simpanan", wait: 2000 },
  { name: "simpananReportPage", label: "Laporan Simpanan", wait: 2000 },
  { name: "jualBeliDashboard", label: "Jual Beli", wait: 2000 },
  { name: "jualBeliReport", label: "Laporan Jual Beli", wait: 2000 },
  { name: "akadConfigPage", label: "Konfigurasi Akad", wait: 2000 },
  { name: "simpananConfigPage", label: "Konfigurasi Simpanan", wait: 2000 },
  { name: "paymentFeeConfigPage", label: "Konfigurasi Biaya", wait: 2000 },
  { name: "pinjamanList", label: "Pinjaman", wait: 2000 },
  { name: "pinjamanReport", label: "Laporan Pinjaman", wait: 2000 },
  { name: "arisanBatchPage", label: "Arisan", wait: 2000 },
  { name: "arisanReport", label: "Laporan Arisan", wait: 2000 },
  { name: "tabunganList", label: "Tabungan", wait: 2000 },
  { name: "tabunganReport", label: "Laporan Tabungan", wait: 2000 },
  { name: "investasiHalalList", label: "Investasi Halal", wait: 2000 },
  { name: "investasiHalalReport", label: "Laporan Investasi Halal", wait: 2000 },
  { name: "pendanaanSyariahList", label: "Pendanaan Syariah", wait: 2000 },
  { name: "pendanaanSyariahReport", label: "Laporan Pendanaan", wait: 2000 },
  { name: "trainingPage", label: "Training", wait: 2000 },
];

export default defineConfig({
  testDir: "./e2e/modules",
  testMatch: ["admin-workflow/**/*.spec.mjs", "simpanan-anggota/**/*.spec.mjs"],
  timeout: 120000,
  expect: {
    timeout: 7000,
  },
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: 1,
  reporter: process.env.CI ? "html" : "list",
  outputDir: "test-results",
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    actionTimeout: 10000,
    navigationTimeout: 20000,
    viewport: { width: 1440, height: 900 },
  },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        channel: "chrome",
        viewport: { width: 1440, height: 900 },
      },
    },
  ],
});

export {
  BASE_URL,
  API_BASE_URL,
  TEST_EMAIL,
  TEST_PASSWORD,
  SCREENSHOT_DIR,
  PUBLIC_PAGES,
  PROTECTED_PAGES,
};