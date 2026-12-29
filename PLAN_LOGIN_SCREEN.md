# Rencana Implementasi: Login Screen (admin.kkpus.id)

**Referensi**: `frontend-plan/admin.kkpus.id/src/modules/login/{login_screen_desktop,mobile,tablet}.html`,
`THEME_STITCH_GUIDE.md`, `STITCH_SCREENS.md` (Screen 1: Login — centered card, navy gradient bg, emerald CTA).
**Target**: `src/pages/auth/{LoginScreen.jsx,LoginScreen.css,components/LoginHeader.jsx,LoginForm.jsx,BenefitsList.jsx,__tests__/LoginScreen.test.jsx}`.
**Standar**: WCAG 2.2 AA, 44px touch targets, Inter font, Material Symbols Outlined, react-bootstrap 5, react-hook-form + zod.

---

## 1. Gap Matrix (Stitch referensi vs implementasi saat ini)

| # | Aspek | Stitch (referensi HTML) | Saat ini (admin.kkpus.id) | Gap | Prioritas | File target |
|---|-------|-------------------------|---------------------------|-----|-----------|-------------|
| 1 | Background | `linear-gradient(135deg, #001f3f 0%, #1e3a5f 50%, #0053dc 100%)` pada `.pbs-login-screen` | Sama (sudah sesuai) | Tidak ada | — | `LoginScreen.css` |
| 2 | Palet accent | Emerald `#059669` untuk submit button, focus ring, border highlight | `#059669` sudah ada di `.pbs-submit-btn`, focus ring | Parsial — konsisten | Medium | `LoginScreen.css` |
| 3 | Border radius card | ROUND_EIGHT = 8px (`rounded-lg` = 0.5rem) | `.pbs-login-card` 0.5rem sudah | Tidak ada | — | `LoginScreen.css` |
| 4 | Layout desktop | 2 kolom: info kiri `lg:col-span-7`, form kanan `lg:col-span-5` | `col-12 col-md-12 col-lg-6` / `col-12 col-md-10 col-lg-6` — split sama | Parsial | Medium | `LoginScreen.jsx` |
| 5 | Layout mobile | Single column, kartu terpusat `max-w-md`, tidak ada split 2 kolom | `col-12 col-md-12` → stack, tapi `Container fluid="lg"` masih memaksa container lebar | Perlu penyesuaian padding mobile | Medium | `LoginScreen.jsx` + CSS `@media (max-width: 767px)` |
| 6 | Layout tablet | 2 kolom, form `md:col-span-5`, info `md:col-span-7` | `col-md-12` stack (tidak 2 kolom di tablet) | Sesuaikan breakpoint tablet | Medium | `LoginScreen.jsx` |
| 7 | Watermark | Desktop: SVG Rub-el-Hizb opacity 0.10; Mobile: radial gradient ambient; Tablet: SVG opacity 0.04 | SVG inline opacity 0.10 selalu | Parsial (desktop sesuai; mobile/tablet harus lebih halus) | Low | `LoginScreen.jsx` (conditional opacity) |
| 8 | Skip link | Desktop ada (`href="#login-form"`); mobile/tablet ada | Ada (`.pbs-sink-link`, `href="#login-form"`) | Tidak ada | — | `LoginScreen.jsx` |
| 9 | Header | Brand icon + judul + subtitle + badge "Sistem Terenkripsi Syariah" | `LoginHeader.jsx` sudah sama | Tidak ada | — | `LoginHeader.jsx` |
| 10 | Benefits card | 3 kartu (account_balance, verified_user, monitoring); deskripsi konsisten | `BenefitsList.jsx` sama, 3 kartu | Tidak ada | — | `BenefitsList.jsx` |
| 11 | Input ikon | `mail` / `lock` Material Symbols, absolute di dalam `.relative` wrapper | `FaUser` / `FaLock` react-icons di dalam `.pbs-input-wrapper` | Ikon beda library, fungsional sama | Low | `LoginForm.jsx` (opsional ganti ke material symbols) |
| 12 | Password toggle | Material Symbols `visibility`/`visibility_off`, `aria-label` berubah | `FaEye`/`FaEyeSlash`, `aria-label` bahasa Indonesia | Sama fungsional | Low | `LoginForm.jsx` |
| 13 | Submit button | `bg-primary` navy, hover `bg-primary-container`, `arrow_forward` ikon | `bg-primary` = emerald `#059669`, `FaArrowRight`, hover `#047857` | Warna bg button: Stitch primary = navy, implementasi = emerald (sengaja per guide syariah) | Low | `LoginScreen.css` (biarkan emerald, dokumentasikan) |
| 14 | Status/alert | `div#form-status role="alert"` hidden default, `aria-live="polite"` mobile/tablet | `serverError` alert `role="alert" aria-live="assertive"` | Parsial | Low | `LoginForm.jsx` |
| 15 | Tahun footer | `© 2025` statis di HTML | `new Date().getFullYear()` dinamis di JSX | Implementasi lebih baik | — | `LoginScreen.jsx` |
| 16 | Validasi | HTML5 `required`, script sederhana | react-hook-form + zod (type-safe) | Implementasi lebih baik | — | `LoginForm.jsx` |
| 17 | Focus ring | `focus:ring-2 focus:ring-primary` | Sudah ada | Tidak ada | — | `LoginScreen.css` |
| 18 | Reduced motion | — | `@media (prefers-reduced-motion: reduce)` ada | Tidak ada | — | `LoginScreen.css` |
| 19 | High contrast | `@media (prefers-contrast: high)` ada di HTML | Ada di CSS | Tidak ada | — | `LoginScreen.css` |
| 20 | Font | Inter (googleapis) | Inter (fontsource via index.html) | Sama, sumber beda | — | `index.html` (sudah benar) |

---

## 2. Rencana Perubahan per File

### 2.1 `src/pages/auth/LoginScreen.jsx`
- [ ] Biarkan `useEffect` force light mode tetap (Stitch login assumed light theme).
- [ ] Ubah grid kolom: desktop `lg` → 2 kolom (info 7/12, form 5/12); tablet `md` → 2 kolom sesuai Stitch tablet (`md:col-span-7` / `md:col-span-5`); mobile `<md` → single stack penuh.
- [ ] `Container fluid="lg"` → pastikan padding mobile tidak berlebih (sesuaikan `.pbs-login-main` padding di CSS mobile).
- [ ] Watermark: tambahkan data atribut atau class conditional untuk opacity per breakpoint (desktop 0.10, tablet 0.04, mobile ambient gradient) — opsi sederhana: sesuaikan CSS media query saja tanpa ubah JSX.
- [ ] Footer: sudah dinamis (`new Date().getFullYear()`), biarkan.
- [ ] Pastikan `id="login-form"` pada `<main>` tetap untuk skip link target.

### 2.2 `src/pages/auth/LoginScreen.css`
- [ ] Sinkronkan CSS variables dengan `THEME_STITCH_GUIDE.md` (`--color-navy-*`, `--color-emerald-600 = #059669`).
- [ ] `.pbs-login-card` border-radius 0.5rem (ROUND_EIGHT) — sudah sesuai, biarkan.
- [ ] `@media (max-width: 767px)`: perkecil `.pbs-login-main` padding (desktop `2.5rem 1rem 4rem` → mobile `1.5rem 1rem 3rem`), `.pbs-login-card-body` padding `2rem` → `1.5rem`.
- [ ] `@media (min-width: 768px) and (max-width: 1023px)`: 2 kolom tablet, card padding sedang.
- [ ] Watermark opacity: desktop 0.10, tablet 0.04, mobile ambient radial gradient (ganti `.pbs-login-watermark` opacity per breakpoint atau tambahkan class mobile).
- [ ] Submit button: emerald `#059669` tetap (aksen syariah), hover `#047857`, focus ring 2px.
- [ ] Touch target 44px: `.pbs-submit-btn` height 3rem, `.pbs-remember-row` min-height 44px — sudah ada, verifikasi.
- [ ] `.pbs-skip-link`: `focus:not-sr-only`, position fixed top-4 left-4, z-index 1100 — verifikasi masih benar.

### 2.3 `src/pages/auth/components/LoginHeader.jsx`
- [ ] Tidak perlu perubahan struktural. Brand + security badge sudah sesuai Stitch desktop.
- [ ] Verifikasi `encodePageToken({ page: "landing" })` arah ke route landing yang benar.

### 2.4 `src/pages/auth/components/BenefitsList.jsx`
- [ ] Konten 3 kartu sudah sama dengan Stitch (account_balance, verified_user, monitoring). Biarkan.
- [ ] Pastikan ikon Material Symbols Outlined termuat (sudah di index.html).

### 2.5 `src/pages/auth/components/LoginForm.jsx`
- [ ] Zod schema sudah menangani email/HP + password. Biarkan.
- [ ] Error alert: `role="alert" aria-live="assertive"` — sesuai desktop Stitch. Untuk konsistensi mobile/tablet bisa `polite`, tetapi assertive acceptable untuk error login.
- [ ] Password toggle: `aria-label` berubah saat klik, `aria-pressed` — sudah benar.
- [ ] Submit button: `disabled={!isFormValid || isSubmitting}`, `aria-busy={isSubmitting}` — sudah benar.
- [ ] Opsional: ganti `FaUser`/`FaLock` react-icons menjadi Material Symbols `mail`/`lock` untuk konsisten dengan Stitch (low priority).

### 2.6 `src/pages/auth/__tests__/LoginScreen.test.jsx`
- [ ] Tambah test: skip link ada dan href ke `#login-form`.
- [ ] Tambah test: submit button disabled saat form invalid.
- [ ] Tambah test: focus email saat mount.
- [ ] Tambah test: password toggle mengubah type input.
- [ ] Jika ada perubahan DOM (mis. ganti icon library), update test yang merujuk testid tersebut.

---

## 3. Prioritas Implementasi

| Prioritas | Item | File | Estimasi |
|-----------|------|------|----------|
| High | Grid responsive: tablet 2 kolom (`md`), mobile single stack; padding mobile | `LoginScreen.jsx`, `LoginScreen.css` | 1 jam |
| High | CSS variables sinkron THEME_STITCH_GUIDE (navy/emerald tokens) | `LoginScreen.css` | 30 menit |
| Medium | Watermark opacity per breakpoint (desktop 0.10 / tablet 0.04 / mobile ambient) | `LoginScreen.jsx` + CSS | 30 menit |
| Low | Ganti input ikon react-icons → Material Symbols (konsisten Stitch) | `LoginForm.jsx` | 15 menit |
| Low | Tambah unit test (skip link, disabled state, focus mount, toggle) | `LoginScreen.test.jsx` | 30 menit |

Total estimasi: ~2,5 jam.

---

## 4. Verifikasi (Setiap Edit Selesai)

1. `npm run lint` — eslint bersih, tidak ada unused-disable directives.
2. `npm run build` — Vite build sukses, tidak ada error assets.
3. `npm test` (Playwright) — snapshot login desktop/mobile/tablet masih cocok; update snapshot jika sengaja diubah.
4. Vitest `__tests__/LoginScreen.test.jsx` — semua test lolos.
5. Manual: buka `http://localhost:5173/login` (dev), cek skip link dengan Tab, cek focus visible, cek 44px touch target, cek mobile/tablet/responsive di DevTools.

---

## 5. Risiko Utama

- **Snapshot Playwright**: perubahan warna/layout akan memecah snapshot visual yang ada (`tests/visual/__snapshots__/visual/LoginScreen.spec.ts-snapshots/`). Harus di-update sengaja setelah perubahan disetujui.
- **Breaking route**: `encodePageToken({ page: "landing" })` di LoginHeader — pastikan route "landing" terdaftar di `RouterConfig.jsx` agar tidak 404 saat klik brand.
- **Watermark opacity mobile**: Stitch mobile pakai radial gradient ambient, bukan SVG. Jika dipaksa SVG opacity 0.10 di mobile akan terlalu gelap di layar kecil — gunakan media query.

---

**Status**: Siap diimplementasi. Mulai dari file `LoginScreen.jsx` (grid responsive) lalu `LoginScreen.css` (tokens + media query).