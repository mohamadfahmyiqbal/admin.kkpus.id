# Changelog

All notable released changes are documented here. Format follows [Keep a Changelog](https://keepachangelog.com/) and [Semantic Versioning](https://semver.org/).

## [2026.12.06] - 2026-12-06

### Fixed
- **Admin — SplashPage (QA):** `_exp` page-token divalidasi (`jwtDecodePage` menolak token kedaluwarsa/tanpa `_exp`); live region ganda dihapus; `role="progressbar"` + `aria-valuemin/max/valuetext`; pause menahan redirect timer (WCAG 2.2.1); props `delay`/`className` mati dibuang; tahun copyright dinamis.
- **Admin — LayoutGlobal:** `userData` divalidasi + redirect bila kosong; `inert` → `data-inert` (React 18 tidak mengenal `inert`); `aria-current="page"` pada item sidebar aktif; selector focus trap diperluas; logout memanggil `POST /auth/logout` agar cookie HttpOnly di-revoke; fetch notifikasi di-debounce.
- **Admin — Breadcrumb & page title terpusat:** `PAGE_META` (37 halaman) + `buildBreadcrumb()` di `LayoutGlobal`; breadcrumb + `<h4>` duplikat dibuang dari 15 halaman (jualBeli, arisan, pinjaman, simpanan, tabungan, investasi); import mati dibersihkan.
- **Admin — MembersPage (UI/UX):** kontras badge/ikon warning `#ffc107` 1.47:1 → `text-warning-emphasis` 7.21:1; header sortable jadi `<button>` di dalam `<th>` (focus order); skeleton 8 baris/4 kartu dengan tinggi tetap (cegah CLS); card layout per anggota ≤768px; empty state menampilkan filter aktif; `focus-visible` ring pada target fokus; `<h3>` duplikat dihapus; kelas spacing fraksional (`.p-2.5`, `.gap-1.5`) → skala bulat Bootstrap; inline `minWidth`/`maxWidth` → kelas CSS; `role="region"` redundan dihapus; emoji `⚠️` → `WarningCircle`.
- **API — Gitleaks (SEC-005):** kredensial DB literal di `create-test-user.cjs` & `scripts/reset_all_member_passwords.mjs` dipindah ke env var via `scripts/dbLocal.{c,m}js` (fail-fast bila env belum di-set); `.gitleaks.toml` allowlist helper/template/cert lokal + SHA `abb2fc2`; gitleaks 0 leak (worktree & 475 commit).
- **API — Dependency (SEC-006):** `socket.io` di-pin `4.8.4` + `socket.io-adapter@2.5.9` → `ws@8.23.1` (fix GHSA-37g9-w4hg-h9qr, high); `npm audit --audit-level=high` 0 high.
- **Admin — Dashboard Approval Modals (DEF-020):** `formatRupiah` identity prop diganti shared `formatRupiah` dari `utils/helpers`; `onSuccess` ditambahkan ke 9 modal (Tabungan/Investasi/Pendanaan/Program/JualBeli/Withdrawal/ManualPayment) → queue refresh tanpa `window.location.reload`; `handleClose`/`handleManualClose` di-`useCallback` untuk stabilkan referensi React.memo; `fetchData?.()` guarded; stale `selected*` di-clear saat modal buka; `ApprovalCenter` mount `DashboardApprovalModals` dengan real `fetchData` (tombol inert fixed); `isTreasurer` di-derive dari `userData.role`; `aria-label` ditambahkan ke 9 modal `role="dialog"`; `ApprovalTable` row key fallback `id ?? title-date-idx`; emoji `⚠️` diganti `<WarningCircle aria-hidden>`

### Verification
- ESLint: 0 error / 0 warning pada semua file yang diubah (admin & api)
- `vite build`: success (135 precache, 2395 kB)
- API: `test:ci` 10/10 PASS, `npm run audit` 0 high, gitleaks 0 leak
- CI/CD: admin `47617596463` ✅, api `47612104790` ✅ (deploy VPS)
- Live: admin 200, api `/health/deep` `{"status":"ok","db":"connected"}`

---

## [2026.12.02] - 2026-12-02

### Fixed
- **Admin — Anggota (simpanan/anggota) P1/P2/P3:** Swal.error on all silent catch blocks (fetch + export + template download); stable row key `tx.id \|\| tx.transaction_id \|\| rowIdx` replacing `Math.random()`; deterministic Tooltip ids; export limit 5000 + Swal warning; removed dead `console.error` / `void err` / commented code; `selectedRoleIds` non-empty validation; PII masking client-side (NIK, phone, email, bank account, emergency contact) via `maskSensitiveData` + `date_of_birth` typo fallback
- **Admin — Anggota UI/UX:** `useReducedMotion` on modals + `reduceMotion` passthrough; `aria-label` on row checkboxes; `aria-labelledby` + stable `key={c.title}` on stat cards; `aria-hidden` on warning emoji; Suspense fallback spinner on lazy modals; missing `ProtectedImage` import restored
- **Admin — Simpanan P1/P2/P3:** Swal.error on 3 catch blocks in `SimpananDashboard`; stable row key + deterministic Tooltip ids; removed extra-small font classes; export limit 5000 + Swal warning; removed dead code + `void err`; report tabs `aria-selected`/`aria-controls`/`id`
- **Admin — Simpanan UI/UX:** Suspense fallback spinner; Bootstrap `Button` with `aria-label` on export; `aria-current` on active tab pills; inline `fontSize: 0.82rem` removed from filter inputs; Jurnal total debet/kredit computed from `filteredRows` (was identical `summary.total_all`); breadcrumb `fontSize: 12px` removed; `SummaryCard` `key={idx}` → `key={c.title}`; reset filter button `extra-small` removed + `aria-label="Reset semua filter pencarian"`
- **Admin — JualBeli:** Swal.error on `fetchTransactions` + `handleExport` silent catch; breadcrumb 12px removed; tabs `role="tablist/tab"` + `aria-controls`
- **Admin — JualBeli Report:** Swal.error on `fetchReport` silent catch; breadcrumb 12px removed
- **Admin — Pinjaman:** Swal.error on `fetchData` silent catch; breadcrumb double-active fixed (only last item active); tabs `role="tablist/tab"` + `aria-selected`/`aria-controls`
- **Admin — Pinjaman Report:** Swal.error on `fetchData` silent catch; native `<button>` export → `<Button variant="success" aria-label="Export laporan pinjaman ke Excel">`; all tabs `aria-selected`
- **Admin — Arisan:** breadcrumb standardized (`aria-label`, single active, `cursor:pointer`); all tabs `aria-selected`

### Added
- E2E Playwright spec: `admin.kkpus.id/e2e/modules/simpanan-anggota/simpanan-anggota.spec.mjs` — 15 test cases covering anggota page (table, stats, filters, sort, empty state), simpanan dashboard (tabs, sub-tabs, export download, import modal), simpanan report (List/Jurnal tabs, filters, export), regression (touch targets ≥44px, PII masking)
- `playwright.config.mjs` — `testMatch` extended to `admin-workflow/**` + `simpanan-anggota/**`
- QA reports: `QA_Report_anggota.md`, `QA_Report_simpanan.md`, `QA_Report_jualbelpinjamanarisan.md` (ISO 27001 + OWASP + code review, severity table per repo)

### Security
- No secrets introduced; gitleaks passed on all commits

### Verification
- ESLint: 0 error / 0 warning on all modified files
- `npm run build`: success (vite v8, 2081 modules)
- CI/CD run `46924307723` (commit `0aaa9a9`) — lint/gitleaks/audit ✅ + Deploy VPS ✅

### Added
- **Configurasi bisnis via admin UI (semua repo):**
  - Simpanan minimal setoran/pencairan (`bill_type.minimal_amount`) — admin `SimpananConfigPage` + public `SukarelaScreen`/`PencairanSimpananScreen`
  - Global configs tabel (`global_configs`) — seed `pendanaan.min_omset_tahunan`/`min_target_dana`, `training.passing_grade`/`total_modules` — admin `GlobalConfigPage` + public `FormPendanaanSyariah`/`Evaluasi`/`Ranking`
  - Produk pinjaman quick nominal/tenor (`loan_products.quick_nominals`/`quick_tenors`) — admin `LoanProductConfigPage` + public `NominalTenorSection` per-produk
  - Margin Jual Beli per anggota/kategori (`FinancingTerm.persentase_anggota`/`persentase_reguler`) — admin `JualBeliMarginConfigPage`
  - Landing hero `/landing/content` — `HeroSection` prop-driven + `LandingPage` fetch
- 4 halaman konfigurasi baru di admin + menu SidebarNav + routes
- Migration `20261202-add-minimal-amount-to-bill-type.js`, `20261203-create-global-configs.js`, `20261203-add-quick-nominal-tenor-to-loan-products.js` dijalankan produksi

- Commit: api `ed886c4` (19 file), admin `0f69080` (6 file), kkpusid `6bc6325` (12 file) — branch `rollback/2026-11-02`

### Fixed
- **SEC-012** - Input validation: prevent non-numeric characters in phone number fields across all registration pages
  - RegisterScreen, Step2Account, Step6EmergencyContact now use strict regex `/^\d{10,15}$/`
  - Event handlers: onKeyPress, onPaste, onContextMenu implemented
  - Auto-correct: paste with special chars (#, *) automatically cleaned
  - Max length: 15 digits for phone, 50 chars for email
  - Clear error messages in Indonesian
  - Accessibility: aria-describedby for screen readers enabled

### Added
- Comprehensive input validation for phone number fields
- Multi-layer protection (client-side + server-side)
- User feedback with helpful placeholder text
- Auto-cleanup of clipboard paste

### Changed
- RegisterScreen.jsx — Added onKeys handlers, maxLength, improved validation
- Step2Account.jsx — Added event handlers, maxLength=15, clearer example
- Step6EmergencyContact.jsx — Same validation consistency
- registrationFormHelpers.js — Stricter regex with `/\D/` pattern

### Security
- No data corruption from special character input
- Backend-safe: only numeric strings allowed in phone fields

## [1.0.0] - 2026-11-21

### Added
- Product Requirements Document (PRD) — 26 requirements, 5 journeys
- Engineering handoff and dev log established
- Functional Specification Document (FSD) — 19 modules, 28 use cases  
- Technical Specification Document (TSD) — architecture, modules, NFRs
- Database Schema / ERD — 53 entities, 5 domains
- QA review & documentation

### Documentation
- Project documentation baseline
- Initial configuration and coding standards