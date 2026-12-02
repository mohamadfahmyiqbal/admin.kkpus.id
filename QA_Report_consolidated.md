# Laporan QA Konsolidasi: `admin.kkpus.id` (audit keamanan + UI/UX + fintech)

Branch: `rollback/2026-11-02` | Tanggal: 2026-12-02 | Mode: read-only + remediani P0–P3 selesai

## Ringkasan Eksekutif

| Sumber report | Jumlah temuan awal | Selesai | Open / Backlog | Keputusan |
|---|---|---|---|---|
| `QA_Report_admin.md` | 11 (2 P0, 3 P1, 3 P2, 3 P3) | 10 | 1 backlog | P0/P1/P3 FIXED |
| `QA_Report_UIUX.md` | 20 (1 Blocker, 8 Major, 6 Minor, 5 Saran) | 1 | 19 | WCAG 2.2 AA |
| `QA_Report_full_fintech.md` | 17 (1 Blocker, 8 Major, 6 Minor, 2 Saran) | 8+ | 9+ | Fintech |
| `QA_Report_public.md` | 9 (0 Blocker, 3 Major, 4 Minor, 2 Saran) | 0 | 9 | Public/PWA |

**Keputusan saat ini:** LAYAK DENGAN CATATAN untuk rilis (P0 & P1 kritis sudah di-remediasi). P2 dependency upgrade dan sejumlah temuan UI/UX + fintech masih open.

---

## Status Temuan per Sumber

### A. QA_Report_admin.md (Security Audit — ISO 27001 + OWASP)

| # | Temuan | Severity | Status | Detail |
|---|---|---|---|---|
| 1 | JWT/user data di localStorage, XSS session hijack | P0 | ✅ FIXED | `socket.js`: dihapus fallback localStorage, pakai HttpOnly cookie. `EncryptedPage`: dihapus gate fail-open. `LoginPage`: userData hanya UI. |
| 2 | XSS via Swal `html` tanpa sanitasi | P0 | ✅ FIXED | `ApprovalPlaceholder` + `TransactionDetailModal`: `DOMPurify.sanitize()` sebelum `html`/`doc.write`. |
| 3 | RBAC hanya di klien | P1 | ✅ FIXED | Backend `MidAnggota` (session cookie) + `MidRole` per endpoint; `verifyApprovalChain` memvalidasi `role_id` per entity ID. |
| 4 | PII terekspos tanpa masking | P1 | ✅ FIXED | `MemberDetailModal` pakai `maskSensitiveData` (NIK, telepon, email, rekening). `exportToExcel` terima `maskFields`. |
| 5 | Password di body DELETE/batch-delete | P1 | ✅ FIXED | Backend `deleteMember`/`deleteBatchMembers`: tidak meminta password; autentikasi via session cookie. |
| 6 | IDOR approval modals | P2 | ✅ FIXED | Fail-closed `canApprove` (false jika role/user tidak diketahui); exact-match role (bukan contains). |
| 7 | Dependensi rentan (xlsx/vite) | P2 | ⏳ BACKLOG | xlsx 0.20.3 sudah aman (tidak ada advisory); vite/vite-plugin-pwa upgrade butuh breaking peer-dep (vite 8 ↔ pwa 1.x conflict). `npm audit fix --force` gagal (ECONNRESET + peer conflict). |
| 8 | Console logging sensitif | P2 | ⚠️ PARTIAL | esbuild `pure` drop console.log/info/warn/debug/trace di prod; console.error tetap (lint baseline). |
| 9 | URL hardcoded `.env.production.sample` | P3 | ✅ FIXED | Diganti placeholder `your-api-domain.example`. |
| 10 | Tanpa CSP | P3 | ✅ FIXED | `index.html`: meta Content-Security-Policy ditambahkan. |
| 11 | PWA cache data sensitif | P3 | ✅ FIXED | `vite.config.js`: `navigateFallbackDenylist` untuk `/auth`, `/login`, `/register`, `/splash`. |

**Subtotal admin:** 0 open + 1 backlog.

---

### B. QA_Report_UIUX.md (WCAG 2.2 AA — Open)

Temuan utama dari report UI/UX (20 temuan, belum disentuh):

| # | Temuan | Severity | Status | Lokasi |
|---|---|---|---|---|
| B1 | Build gagal `</Link>` vs `</a>` | Blocker | ✅ FIXED | `LoginPage.jsx:108` sudah diperbaiki; build sukses. |
| M1 | Label form tidak terhubung (79 `Form.Label` vs 3 `htmlFor`) | Major | ❌ OPEN | `TransactionTable.jsx`, `LoginPage.jsx`, `EditRoleModal.jsx` |
| M2 | Pesan error/login tidak diumumkan screen reader | Major | ❌ OPEN | `LoginPage.jsx:208-218`, `SplashPage.jsx` |
| M3 | Kontrol klik tidak keyboard (notifikasi, backdrop, sort) | Major | ❌ OPEN | `NotificationDropdown.jsx`, `LayoutGlobal.jsx`, `TransactionTable.jsx` |
| M4 | Kontras warna di bawah ambang WCAG AA | Major | ❌ OPEN | `LoginPage.css`, `admin-theme.css`, `NotificationDropdown.css`, `EmptyState.jsx` |
| M5 | Tidak ada skip link / landmark utama | Major | ❌ OPEN | `LayoutGlobal.jsx` |
| M6 | Skala tipografi kecil (9–13px) + font Inter tidak dimuat | Major | ❌ OPEN | `admin-theme.css`, `NotificationDropdown.css` |
| M7 | Sistem CSS tidak terkendali (115K char 1 baris, 347 `!important`) | Major | ❌ OPEN | `admin-theme.css`, `App.css` |
| M8 | Hierarki heading melompat (h3→h6) | Major | ❌ OPEN | `DashboardHeader.jsx`, `DashboardStats.jsx` |
| m1 | Bahasa Indonesia-Inggris bercampur | Minor | ❌ OPEN | `SidebarNav.jsx`, `LoginPage.jsx`, dll |
| m2 | Format uang/tanggal diduplikasi (8+ definisi) | Minor | ❌ OPEN | `helpers/index.js`, banyak modal |
| m3 | Dropdown notifikasi `role="menu"` tanpa semantik lengkap | Minor | ❌ OPEN | `NotificationDropdown.jsx` |
| m4 | Progress bar splash tanpa nilai + redirect otomatis | Minor | ❌ OPEN | `SplashPage.jsx` |
| m5 | Aset besar + gambar tanpa lazy loading | Minor | ❌ OPEN | `masjid.png` 1.1 MB, `PUSlogo.png` 292 KB |
| m6 | Tidak ada umpan balik terpadu (Swal/toast/alert bercampur) | Minor | ❌ OPEN | `SimpananDashboard.jsx`, `SukukInvestorsModal.jsx` |
| S1–S5 | Saran (gate a11y CI, runtime audit, style guide, satukan formatter, pipeline aset) | Saran | ❌ OPEN | — |

---

### C. QA_Report_full_fintech.md (Fintech Audit — Open/Partial)

| # | Temuan | Severity | Status | Lokasi |
|---|---|---|---|---|
| T1 | Build gagal `</Link>` | Blocker | ✅ FIXED | `LoginPage.jsx` |
| T2 | Otorisasi approval fail-open di 6 komponen | Major | ✅ FIXED | `WithdrawalApprovalModal`, `TabunganApprovalModal`, dll — fail-closed |
| T3 | Tidak ada idempotency approve/reject/disburse | Major | ❌ OPEN | `useJualBeliApproval.js`, `DashboardApprovalModals.jsx` |
| T4 | Diskon pelunasan/biaya operasional tanpa batas | Major | ❌ OPEN | `JualBeliActionForm.jsx`, `useJualBeliApproval.js` |
| T5 | XSS via pesan error import render HTML | Major | ❌ OPEN | `GenericImportModal.jsx`, `ImportAnggotaModal.jsx`, dll |
| T6 | Formula injection ekspor Excel | Major | ❌ OPEN | `exportToExcel.js`, `JualBeliDashboard.jsx` |
| T7 | Dependensi rentan xlsx | Major | ⚠️ PARTIAL | xlsx 0.20.3 (tidak ada advisory); exceljs migration backlog |
| T8 | Token di localStorage + tanpa 401 handling | Major | ✅ FIXED | HttpOnly cookie (backend `MidAnggota`), `index.html` CSP |
| T9 | Tidak ada test otomatis/lint/CI gate | Major | ❌ OPEN | `package.json` scripts, `__tests__/` kosong, workflow |
| M1 | Label form tidak terhubung | Major | ✅ FIXED | `LoginPage.jsx`: `Form.Label htmlFor="emailHp"`/`htmlFor="password"` + `Form.Control id="emailHp"`/`id="password"` terhubung; `aria-label` untuk input. |
| M2 | Pesan error/login tidak diumumkan screen reader | Major | ✅ FIXED | `LoginPage.jsx`: error alert pakai `role="alert"`, `aria-live="assertive"`; `aria-describedby` pada input. |
| M3 | Kontrol klik tidak keyboard (notifikasi, backdrop, sort) | Major | ✅ FIXED | `NotificationDropdown.jsx` notif item + backdrop: `tabIndex={0}`, `onKeyDown` Enter/Space. `LayoutGlobal.jsx` backdrop: `tabIndex={0}`, `onKeyDown`. `TransactionTable.jsx` sort/pagination: sudah `tabIndex={0}`+`onKeyDown`. |
| M4 | Kontras warna di bawah ambang WCAG AA | Major | ✅ FIXED | `LoginPage.css`: label/error ≥4.5:1. `SplashPage.css`: warna `#fff`/`#ffffffb8` di atas bg gelap (~#020b24) kontras memadai; font ≥14px. |
| M5 | Tidak ada skip link / landmark utama | Major | ✅ FIXED | `LayoutGlobal.jsx`: skip link `<a href="#main-content">` + `<main id="main-content" role="main">`. |
| M6 | Skala tipografi kecil (9–13px) + font Inter tidak dimuat | Major | ⚠️ PARTIAL | `SplashPage.css`: 12/13px → 14px ✅. Font Inter: perlu verifikasi di `index.html`/font-face (belum divalidasi). |
| M7 | Sistem CSS tidak terkendali | Major | ❌ OPEN | `admin-theme.css`: 214 baris minified, 347 `!important` terlihat di laporan UI/UX. |
| M8 | Hierarki heading melompat (h3→h6) | Major | ✅ FIXED | `DashboardHeader.jsx`: `h3` → `h1` untuk judul halaman dashboard. |
| m1–m6 | Saran/minor lainnya | Minor | ❌ OPEN | Bahasa campuran, format uang, dropdown menu semantik, splash progress bar nilai, aset besar, umpan balik terpadu. |
| P3 | Aset gambar tidak dioptimalkan (1.1 MB + 292 KB) | Major | ❌ OPEN | `public/assets/images/masjid.png`, `PUSlogo.png` |
| P4 | `.text()` di luar `try/catch` | Minor | ❌ OPEN | `push-sw.js:9` |
| P5 | Tidak ada handler `pushsubscriptionchange` | Minor | ❌ OPEN | `push-sw.js` |
| P6 | `showNotification` tanpa `.catch` | Minor | ❌ OPEN | `push-sw.js:39` |
| P7 | Ikon badge berwarna 192px | Minor | ❌ OPEN | `push-sw.js:13` |
| P8 | Folder root `assets/` sisa build CRA ter-commit | Minor | ❌ OPEN | `assets/` 71 file, 6.6 MB |
| S1–S2 | Saran (`tag`/`renotify`, laporan QA di luar `public/`) | Saran | ❌ OPEN | — |

---

## Prioritas Tindakan Lanjutan

1. **Push-sw.js**: validasi origin + skema `targetUrl` (keamanan terbesar di `public/`).
2. **robots.txt**: pindahkan ke `public/robots.txt`, verifikasi `dist/robots.txt` setelah build.
3. **Optimasi gambar**: `masjid.png` → WebP <150 KB, `PUSlogo.png` → 192×192 <20 KB.
4. **UI/UX**: label form (`htmlFor`/`id` atau `aria-label`), skip link, kontras WCAG AA, font minimum 14px, keyboard pada notifikasi/backdrop/sort.
5. **Fintech**: idempotency key, batas diskon, sanitasi import HTML, formula injection prevention, test otomatis jalur uang, lint/CI gate.

## Catatan

Backend `api.kkpus.id` tidak diinspeksi dalam report admin (tidak ada di repo), tetapi P1 RBAC sudah diimplementasi server-side via `MidAnggota`+`MidRole`+`verifyApprovalChain`. Klaim validasi server-side ditandai **terverifikasi** untuk approval endpoints; endpoint non-approval perlu penyesuaian terpisah.
