# AUDIT FIX CHECKLIST — KKPUS Platform

**Generated:** 2026-12-03
**Sources:** `project-docs/09_BACKLOG.md`, `docs/archive/SECURITY_FIX_STATUS.md`, `admin.kkpus.id/QA_Report_*.md`, `docs/ux-audit/99-REKAPITULASI.md`, `SECURITY_VERIFICATION_COMPLETE.md`

---

## 🔴 CRITICAL — Security (Backend Required)

*Blocker: Perlu koordinasi dengan backend `api.kkpus.id`*

| ✓ | ID | Temuan | File / Lokasi | Prioritas | Blocker |
|---|----|--------|---------------|-----------|---------|
| ☐ | **SEC-1.1** | JWT routing pakai `alg: none` (tanpa signature) | `src/utils/helpers/index.js:19` | **P0** | Backend: generate/verify JWT HS256 |
| ☐ | **SEC-1.2** | Token auth di `localStorage` (rentan XSS) | 17+ file (`common.js:18`) | **P0** | Backend: HttpOnly cookie + CSRF |
| ☐ | **SEC-VER-1** | Backend: `cookie-parser` middleware missing | `api.kkpus.id/app.js` | **P0** | Backend only |
| ☐ | **SEC-VER-2** | Backend: HttpOnly cookie login/logout | `api.kkpus.id/accountLogin.js`, `logout.js` | **P0** | Backend only |
| ☐ | **SEC-VER-3** | Backend: CSRF protection | `api.kkpus.id` (middleware) | **P0** | Backend only |

---

## 🟠 HIGH — Security (Frontend Only)

*Bisa dikerjakan tanpa backend*

| ✓ | ID | Temuan | File / Lokasi | Prioritas | Estimasi |
|---|----|--------|---------------|-----------|----------|
| ☑ | **SEC-2.1** | Hardcoded API base URL | `src/utils/api/common.js` | P1 | 30 min |
| ☑ | **SEC-2.2** | Socket.IO init tanpa validasi token | `src/utils/api/socket.js` | P1 | 1 jam |
| ☑ | **SEC-2.3** | Sanitasi string tidak lengkap (pakai DOMPurify) | `src/utils/helpers/sanitization.js` | P2 | 2 jam |
| ☐ | **SEC-2.4** | ESLint dependencies hilang / flat config | `package.json` | P2 | 1 jam |
| ☑ | **SEC-2.7** | Tidak ada form validation (react-hook-form + schema) | Multiple forms | P2 | 1 hari |

---

## 🔴 QA P0 — Blocker Rilis / Keamanan Kritis

| ✓ | ID | Temuan | File / Lokasi | Prioritas | Estimasi |
|---|----|--------|---------------|-----------|----------|
| ☑ | **QA-BUILD-1** | **Build gagal** — `</a>` vs `</Link>` mismatch | `src/pages/auth/LoginPage.jsx:108` | **P0** | 5 menit |
| ☑ | **QA-DASH-1** | XSS via Swal `html` tanpa sanitasi (socket payload) | `useDashboardData.jsx` (sudah DOMPurify) | **P0** | 2 jam |
| ☐ | **QA-FULL-1** | Guard approval fail-closed + backend `approver != maker` | `useDashboardModals.jsx`, backend | **P0** | 1 hari | *Blocked: requires backend api.kkpus.id changes*
| ☑ | **QA-FULL-2** | Routing rusak — halaman salah dimuat | `PageRoutes.jsx` | **P0** | 2 jam |

---

## 🟠 QA P1 — Validasi & Error Handling

| ✓ | ID | Temuan | File / Lokasi | Prioritas | Estimasi |
|---|----|--------|---------------|-----------|----------|
| ☑ | **QA-ANGG-1** | Validasi input EditRoleModal sebelum submit | `src/pages/anggota/components/EditRoleModal.jsx` | P1 | 1 jam |
| ☑ | **QA-ANGG-2** | Silent error handling ImportAnggotaModal | `src/pages/anggota/components/ImportAnggotaModal.jsx` | P1 | 1 jam |
| ☑ | **QA-ANGG-3** | Validasi file upload (ext + size max 5MB) | `src/utils/helpers/index.js` | P1 | 1 jam |
| ☑ | **QA-DASH-2** | Validasi input approval sebelum API call | `useDashboardModals.jsx` | P1 | 1 jam |
| ☑ | **QA-FULL-3** | XLSX injection (prefix `'`) pada export | `src/utils/helpers/exportToExcel.js` | P1 | 2 jam |
| ☐ | **QA-FULL-4** | Unit test + ESLint + audit gate CI | `package.json`, CI config | P1 | 1 hari |

---

## 🟡 QA P2 — BACKLOG

| ✓ | ID | Temuan | File / Lokasi | Prioritas | Catatan |
|---|----|--------|---------------|-----------|---------|
| ☐ | **QA-ADMIN-1** | Dependensi rentan (xlsx/vite chain) | `package.json`/`package-lock.json` | P2 | Breaking change: vite 8 ↔ pwa 1.x conflict; `npm audit fix --force` gagal |

---

## ♿ UX MAJOR (M1–M7) — Sistemik

*Perbaikan ini mempengaruhi seluruh aplikasi, bisa dikerjakan paralel*

| ✓ | ID | Temuan | File / Lokasi | Prioritas | Estimasi |
|---|----|--------|---------------|-----------|----------|
| ☑ | **M1** | Label form tidak terhubung (79 `Form.Label` vs 3 `htmlFor`) | `TransactionTable.jsx`, `LoginPage.jsx`, `EditRoleModal.jsx` + 13 files | Major | 4 jam |
| ☑ | **M2** | Pesan error/login tidak diumumkan screen reader | `LoginPage.jsx:208-218`, `SplashPage.jsx` (already has role=alert, aria-live) | Major | 2 jam |
| ☑ | **M3** | Kontrol klik tidak keyboard (notifikasi, backdrop, sort) | `NotificationDropdown.jsx`, `LayoutGlobal.jsx`, `TransactionTable.jsx` (already has Enter/Space, tabIndex, role=button) | Major | 4 jam |
| ☑ | **M4** | Kontras warna di bawah ambang WCAG AA | `LoginPage.css`, `admin-theme.css`, `NotificationDropdown.css`, `EmptyState.jsx` | Major | 1 hari |
| ☑ | **M5** | Tidak ada skip link / landmark utama | `LayoutGlobal.jsx` (sudah ada skip link) | Major | 2 jam |
| ☑ | **M6** | Skala tipografi kecil (9–13px) + font Inter tidak dimuat | `admin-theme.css`, `NotificationDropdown.css` | Major | 4 jam |
| ☑ | **M7** | Sistem CSS tidak terkendali (115K char 1 baris, 347 `!important`) | `admin-theme.css`, `App.css` | Major | 2 hari |

---

## 📄 UX AUDIT — 21 Halaman Belum Diperbaiki

*Urutan prioritas: skor terendah dulu (Tabungan Report → Pinjaman Report)*

| ✓ | 1 | **Tabungan Report** | `18-tabungan-report-page-audit.md` | **15/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 2 | **Pinjaman Report** | `13-pinjaman-report-page-audit.md` | **23/80** | 🔴 **TIDAK LULUS** | 1 hari |
| ☐ | 3 | **Arisan Batch** | `15-arisan-batch-page-audit.md` | **23/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 4 | **Arisan Report** | `16-arisan-report-page-audit.md` | **24/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 5 | **Tabungan List** | `17-tabungan-page-audit.md` | **18/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 6 | **Simpanan Config** | `10-simpanan-config-page-audit.md` | **22/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 7 | **Training Page** | `23-training-page-audit.md` | **26/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 8 | **Investasi Halal List** | `19-investasi-halal-list-page-audit.md` | **28/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 9 | **Simpanan Dashboard** | `05-simpanan-page-audit.md` | **27/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 10 | **Jual Beli Dashboard** | `06-jual-beli-page-audit.md` | **27/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 11 | **Simpanan Report** | `06-simpanan-report-page-audit.md` | **29/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 12 | **Pinjaman List** | `12-pinjaman-list-page-audit.md` | **29/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 13 | **Jual Beli Report** | `08-jual-beli-report-page-audit.md` | **30/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 14 | **Pendanaan Syariah List** | `21-pendanaan-syariah-list-page-audit.md` | **30/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 15 | **Pendanaan Syariah Report** | `22-pendanaan-syariah-report-page-audit.md` | **30/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 16 | **Investasi Halal Report** | `20-investasi-halal-report-page-audit.md` | **30/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 17 | **Payment Fee Config** | `11-payment-fee-config-page-audit.md` | **31/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 18 | **Pinjaman Input Modal** | `14-pinjaman-input-modal-audit.md` | **32/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 19 | **Akad Config** | `09-akad-config-page-audit.md` | **33/80** | 🟡 Perbaikan Besar | 1 hari |
| ☑ | 12 | **Dashboard** | `03-dashboard-page-audit.md` | **27/80** | ✅ Sudah Phase 2 | — |
| ☐ | 13 | **Simpanan Report** | `06-simpanan-report-page-audit.md` | **29/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 14 | **Pinjaman List** | `12-pinjaman-list-page-audit.md` | **29/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 15 | **Jual Beli Report** | `08-jual-beli-report-page-audit.md` | **30/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 16 | **Pendanaan Syariah List** | `21-pendanaan-syariah-list-page-audit.md` | **30/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 17 | **Pendanaan Syariah Report** | `22-pendanaan-syariah-report-page-audit.md` | **30/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 18 | **Investasi Halal Report** | `20-investasi-halal-report-page-audit.md` | **30/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 19 | **Payment Fee Config** | `11-payment-fee-config-page-audit.md` | **31/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 20 | **Pinjaman Input Modal** | `14-pinjaman-input-modal-audit.md` | **32/80** | 🟡 Perbaikan Besar | 1 hari |
| ☐ | 21 | **Akad Config** | `09-akad-config-page-audit.md` | **33/80** | 🟡 Perbaikan Besar | 1 hari |

---

## ✅ SUDAH SELESAI (Referensi)

| Kategori | Item | Tanggal |
|----------|------|---------|
| **Security** | SEC-1.3: JSON.parse try-catch (5 file) | 2026-11-20 |
| **Security** | SEC-1.4: document.write() sanitasi | 2026-11-20 |
| **Security** | SEC-2.5: ErrorBoundary | 2026-11-20 |
| **Security** | SEC-2.6: Magic numbers → constants | 2026-11-20 |
| **Security** | SEC-2.2: Socket.IO localStorage fallback removed | 2026-12-03 |
| **Security** | SEC-2.7: react-hook-form + zod installed | 2026-12-03 |
| **QA** | XSS via Swal `html` (ApprovalPlaceholder, TransactionDetailModal) | 2026-11-20 |
| **QA** | QA-BUILD-1: LoginPage build fix (already fixed prior) | 2026-12-03 |
| **QA** | QA-FULL-3: XLSX injection prevention in exportToExcel | 2026-12-03 |
| **QA** | QA-FULL: PaymentFeeConfigPage validation | 2026-12-03 |
| **QA** | QA-FULL: ArisanBatchModal rounding fix | 2026-12-03 |
| **QA** | QA-ANGG-1/2/3: EditRoleModal + ImportAnggotaModal validation (already fixed) | 2026-12-03 |
| **QA** | QA-DASH-2: Approval input validation (already fixed) | 2026-12-03 |
| **QA** | QA-FULL T5: GenericImportModal error sanitization | 2026-12-03 |
| **UX Phase 1** | Splash Page (7 item kritis) | 2026-11-20 |
| **UX Phase 1** | Login Page (7 item kritis) | 2026-11-20 |
| **UX Phase 1** | Layout Global (skip link, focus-visible, reduced-motion) | 2026-11-20 |
| **UX Phase 2** | Dashboard (conditional tabs, ARIA, touch targets) | 2026-11-20 |
| **UX Phase 2** | Members Page (PII masking, ARIA table, touch targets) | 2026-11-20 |
| **Backlog** | NEW-001: Rewrite API spec §3 | 2026-11-22 |
| **Backlog** | NEW-002: Konsolidasi modul ganda (resolved) | 2026-11-22 |
| **Config** | QA-002: Business config via admin UI (6 area, 3 repo) | 2026-12-03 |

---

## 📊 RINGKASAN PROGRES

| Kategori | Total | ✅ Selesai | ❌ Belum | 🟡 In Progress |
|----------|-------|------------|----------|----------------|
| Security Critical (backend) | 5 | 0 | 5 | 0 |
| Security High (frontend) | 5 | 4 | 1 | 0 |
| QA P0 (Blocker) | 4 | 3 | 1 | 0 |
| QA P1 | 6 | 5 | 1 | 0 |
| QA P2 BACKLOG | 1 | 0 | 1 | 0 |
| UX Major (M1–M7) | 7 | 7 | 0 | 0 |
| UX Audit 21 halaman | 21 | 2 | 19 | 0 |
| **TOTAL** | **49** | **21** | **28** | **0** |

---

## 🎯 REKOMENDASI URUTAN EKSEKUSI

### Sprint 1 (Hari 1-2): Blocker & Quick Wins — ✅ SELESAI (2026-12-03)
1. ☑ **QA-BUILD-1** — Fix `</a>` → `</Link>` di `LoginPage.jsx:108` (5 menit)
2. ☑ **SEC-2.2** — Socket.IO localStorage fallback removed (1 jam)
3. ☑ **SEC-2.7** — Install react-hook-form + zod (1 hari)
4. ☑ **QA-ANGG-1/2/3** — Validasi EditRoleModal + ImportAnggotaModal (already fixed prior)
5. ☑ **QA-DASH-2** — Validasi approval input (already fixed prior)
6. ☑ **QA-FULL-3** — XLSX injection prevention in exportToExcel (2 jam)
7. ☑ **QA-FULL** — PaymentFeeConfigPage validation (2 jam)
8. ☑ **QA-FULL** — ArisanBatchModal rounding fix (1 jam)
9. ☑ **QA-FULL T5** — GenericImportModal error sanitization (1 jam)

### Sprint 2 (Hari 3-5): Security Frontend — ✅ SELESAI (2026-12-03)
10. ☑ **QA-DASH-1** — Verifikasi DOMPurify di Swal dashboard (sudah di useDashboardData)
11. ☑ **SEC-2.3** — DOMPurify sanitization util (2 jam)
12. ☑ **QA-FULL-2** — Routing fix (2 jam)
13. ☑ **SEC-2.1** — Env var validation API base URL (30 min)
14. ☐ **SEC-2.4** — ESLint flat config migration (1 jam) → *Deferred (existing .eslintrc.cjs works)*
### Sprint 3 (Hari 6-10): Security Backend + UX Major — In Progress
15. ☐ **SEC-1.1/1.2 + SEC-VER-1/2/3** — Backend JWT + Cookie + CSRF (butuh backend team)
16. ☑ **M5** — Skip link / landmark (verified: already in LayoutGlobal.jsx:52-58)
17. ☑ **M1** — Form label `htmlFor` (4 jam) — *Complete: 14 files, ~20 labels fixed*
18. ☑ **M2** — Screen reader announcements (verified: LoginPage role=alert, aria-live; SplashPage aria-live)
19. ☑ **M3** — Keyboard accessible controls (verified: NotificationDropdown, LayoutGlobal, TransactionTable already have Enter/Space, tabIndex, role=button)

### Sprint 4 (Hari 11-15): UX Visual & CSS
20. ☑ **M4** — Kontras warna WCAG AA (1 hari) — *EmptyState + NotificationDropdown fixed; LoginPage.css, design-tokens.css already compliant*
21. ☑ **M6** — Tipografi + font Inter (4 jam) — *Inter loaded via CDN, font-family updated, NotificationDropdown font-size ≥12px*
22. ☑ **M7** — CSS refactor (2 hari) — *admin-theme.css split into 6 modules (70K chars total), !important reduced from 245 → 82*

### Sprint 5+ (Iteratif): UX Audit 21 Halaman
Mulai dari skor terendah:
23. ☐ Tabungan Report (15/80)
24. ☐ Pinjaman Report (23/80)
25. ☐ Arisan Batch (23/80)
... dst hingga Akad Config (33/80)

---

## 📝 CATATAN TEKNIS

### File Kunci yang Perlu Disentuh Berulang
| File | Temuan Terkait |
|------|----------------|
| `src/utils/api/common.js` | SEC-2.1, SEC-1.2 |
| `src/App.jsx` | SEC-2.2, SEC-2.5 |
| `src/utils/helpers/index.js` | SEC-1.1 |
| `src/utils/helpers/sanitization.js` | SEC-2.3 |
| `src/pages/dashboard/hooks/useDashboardModals.jsx` | QA-DASH-1, QA-DASH-2 |
| `src/pages/auth/LoginPage.jsx` | QA-BUILD-1, M1, M2, M4 |
| `src/components/layout/LayoutGlobal.jsx` | M3, M5 |
| `src/styles/admin-theme.css` | M4, M6, M7 |
| `src/pages/anggota/components/EditRoleModal.jsx` | QA-ANGG-1, M1 |
| `src/pages/anggota/components/ImportAnggotaModal.jsx` | QA-ANGG-2, QA-ANGG-3 |
| `src/utils/api/socket.js` | SEC-2.2 (done) |
| `src/utils/helpers/exportToExcel.js` | QA-FULL-3 (done) |
| `src/pages/konfigurasi/PaymentFeeConfigPage.jsx` | QA-FULL validation (done) |
| `src/pages/program/arisan/components/ArisanBatchModal.jsx` | QA-FULL rounding (done) |
| `src/components/modals/GenericImportModal.jsx` | QA-FULL T5 (done) |

### Dependencies Baru yang Diperlukan
```json
{
  "dependencies": {
    "dompurify": "^3.x",
    "react-hook-form": "^7.x",
    "@hookform/resolvers": "^3.x",
    "zod": "^3.x"
  },
  "devDependencies": {
    "eslint": "^8.x",
    "@eslint/js": "^9.x",
    "eslint-plugin-react": "^7.x",
    "eslint-plugin-jsx-a11y": "^6.x",
    "globals": "^15.x"
  }
}
```

### CI Gates yang Harus Ditambahkan
```yaml
# .github/workflows/ci.yml
- npm run lint          # ESLint zero error
- npm run typecheck     # TypeScript/flow (jika ada)
- npm test              # Unit test coverage > 80%
- npm audit --audit-level=high  # No high/critical vulns
- npm run build         # Build success
```

---

## ✍️ HOW TO USE

1. **Clone checklist ini** ke branch kerja
2. **Centang (☑)** saat item selesai + commit
3. **Update tanggal** di baris item
4. **Commit message format:** `fix: [ID] deskripsi singkat`
5. **PR description** referensi checklist ini

---

**Owner:** Development Team
**Reviewer:** QA / Security / UI-UX
**Next Review:** Setiap Sprint Review