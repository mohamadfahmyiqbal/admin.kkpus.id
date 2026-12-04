# UI/UX REVIEW REPORT — Admin KKPUS

**Tanggal Review:** 4 Desember 2026
**Reviewer:** UI/UX (Skill `/uiux`)
**Branch:** `rollback/2026-11-02`
**Scope:** `admin.kkpus.id/src/components/layout/LayoutGlobal.jsx` + layout modules
**Surface:** static code review (no runtime/browser tab available)

---

## 1. Ringkasan

| Severity | Jumlah | Status |
|----------|:------:|:------:|
| Critical | 0 | — |
| High     | 2 | ✅ FIXED |
| Medium   | 4 | ✅ FIXED |
| Low      | 3 | ✅ FIXED |

---

## 2. Temuan

### 🟠 HIGH

#### H1. Skip link target tidak menerima focus (WCAG 2.4.1) — ✅ FIXED
**Lokasi:** `LayoutGlobal.jsx:52-61`
**Bukti:** Skip link `href="#main-content"` mengarah ke `<main id="main-content" tabIndex={-1}>`. Sebelumnya tidak ada `onClick` untuk memindahkan focus ke target.
**Impact:** Keyboard users tidak bisa skip ke main content.
**Fix:** `onClick` memanggil `document.getElementById("main-content")?.focus()`.

#### H2. Mobile sidebar tanpa focus trap / inert (WCAG 2.4.3) — ✅ FIXED
**Lokasi:** `LayoutGlobal.jsx:95-104`, `SidebarNav.jsx:79-87, 233-235`
**Bukti:** Sebelumnya backdrop `role="button"` menutup sidebar, tetapi tidak ada `aria-modal`, focus management, atau `inert` pada konten belakang.
**Impact:** Keyboard/screen reader users kehilangan konteks.
**Fix:** `role="dialog"` + `aria-modal="true"` pada aside saat mobile terbuka; `inert` pada page-wrapper; auto-focus link pertama saat sidebar dibuka.

### 🟡 MEDIUM

#### M1. Backdrop role="button" tanpa keyboard semantics — ✅ FIXED
**Lokasi:** `LayoutGlobal.jsx:79-85`
**Bukti:** Backdrop sebelumnya `role="button"` dengan `tabIndex={0}` dan keydown handler yang membingungkan screen reader.
**Fix:** Diubah menjadi `aria-hidden="true"` non-interactive; penutupan tetap via `onClick`.

#### M2. Touch target toggle sidebar 36×36px (WCAG 2.5.5) — ✅ FIXED
**Lokasi:** `SidebarToggleButton.jsx:14-17`
**Bukti:** Inline style `36px` override CSS `min-height: 44px`.
**Fix:** Diubah menjadi `44px` (width/height/minWidth/minHeight).

#### M3. `aria-expanded` pada parent menu item tanpa `aria-controls` — ✅ FIXED
**Lokasi:** `SidebarNav.jsx:38, 44`
**Bukti:** Tombol dropdown punya `aria-expanded` tapi tidak ada `aria-controls`; submenu tidak punya `id`.
**Fix:** Ditambahkan `aria-controls={submenu-${key}}` pada tombol dan `id={submenu-${key}}` pada `<ul>` submenu.

#### M4. Hardcoded padding-top 112px/64px tidak konsisten dengan design token — ✅ FIXED
**Lokasi:** `LayoutGlobal.jsx:98`
**Bukti:** Nilai raw `112px`/`64px`; token `--header-height` (64px) dan `--header-height-mobile` (58px) tidak dipakai.
**Fix:** Menggunakan `var(--header-height, 64px)` dan `var(--header-height-mobile, 58px)`.

### 🟢 LOW

#### L1. Logo `alt="Logo"` generik — ✅ FIXED
**Lokasi:** `SidebarNav.jsx:243`
**Fix:** Diubah menjadi `alt="Logo KKPUS"`.

#### L2. Redundant `aria-label` pada skip link — ✅ FIXED
**Lokasi:** `LayoutGlobal.jsx:51`
**Fix:** `aria-label` dihapus; teks link sudah deskriptif.

#### L3. Duplicate `.skip-link` definition di 3 file — ✅ FIXED
**Lokasi:** `_accessibility.css`, `_components.css`, `admin-theme.css`
**Fix:** Dihapus duplikat; definisi tunggal di `_accessibility.css` yang dipakai.

---

## 3. Ringkasan per repo

| Repo | Critical | High | Medium | Low | Status |
|------|:--------:|:----:|:------:|:---:|:------:|
| admin.kkpus.id | 0 | 2 | 4 | 3 | ✅ ALL FIXED |
| kkpusid | — | — | — | — | not in scope |
| api.kkpus.id | — | — | — | — | not in scope |

**Verifikasi:** `npm run build` (vite) berhasil setelah semua perbaikan.

**Commit:**
- `37a533b` — fix(uiux): H1, H2, M2, M4
- `60c950d` — fix(uiux): M1, M3, L1

Branch `rollback/2026-11-02`, belum di-push.