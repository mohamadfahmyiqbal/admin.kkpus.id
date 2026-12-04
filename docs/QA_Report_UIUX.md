# UI/UX REVIEW REPORT — Admin KKPUS

**Tanggal Review:** 4 Desember 2026
**Reviewer:** UI/UX (Skill `/uiux`)
**Branch:** `rollback/2026-11-02`
**Scope:** `admin.kkpus.id/src/components/layout/LayoutGlobal.jsx` + layout modules
**Surface:** static code review (no runtime/browser tab available)

---

## 1. Ringkasan

| Severity | Jumlah |
|----------|:------:|
| Critical | 0 |
| High     | 2 |
| Medium   | 4 |
| Low      | 3 |

---

## 2. Temuan

### 🟠 HIGH

#### H1. Skip link target tidak menerima focus (WCAG 2.4.1)
**Lokasi:** `LayoutGlobal.jsx:52-58`, `main` `tabIndex={-1}` di `LayoutGlobal.jsx:105`
**Bukti:** Skip link `href="#main-content"` mengarah ke `<main id="main-content" tabIndex={-1}>`. `tabIndex=-1` memungkinkan programmatic focus, namun link sendiri tidak memanggil `focus()` pada target. Banyak browser tidak auto-focus target; skip link menjadi no-op bagi screen reader.
**Impact:** Keyboard users tidak bisa skip ke main content.
**Fix:** tambahkan `onClick={() => document.getElementById("main-content")?.focus()}` pada skip link, atau atur `tabIndex` dan focus management.

#### H2. Mobile sidebar tanpa focus trap / inert (WCAG 2.4.3)
**Lokasi:** `LayoutGlobal.jsx:76-90`, `SidebarNav.jsx:74-285`
**Bukti:** Backdrop `role="button"` menutup sidebar, tetapi tidak ada `aria-modal`, focus trap, atau `inert` pada konten belakang. Fokus keyboard bisa keluar dari sidebar ke elemen di belakang backdrop.
**Impact:** Keyboard/screen reader users kehilangan konteks dan bisa menginteraksikan elemen di belakang overlay.
**Fix:** tambah `aria-modal="true"` pada aside, implement focus trap (focus first/last link), set `inert` pada `#main-wrapper` saat sidebar terbuka di mobile.

### 🟡 MEDIUM

#### M1. Backdrop role="button" tanpa keyboard semantics yang lengkap
**Lokasi:** `LayoutGlobal.jsx:76-90`
**Bukti:** `onKeyDown` hanya menangani Enter/Space. Tidak ada `aria-hidden` saat sidebar tertutup (elemen tidak dirender, OK), tapi saat terbuka, backdrop tidak ditandai `aria-hidden` pada main content.
**Impact:** Screen reader mengumumkan backdrop sebagai kontrol yang membingungkan.
**Fix:** set `aria-hidden="true"` pada backdrop, dan `aria-hidden` pada konten utama saat sidebar mobile terbuka.

#### M2. Touch target toggle sidebar 36×36px (WCAG 2.5.5)
**Lokasi:** `SidebarToggleButton.jsx:16-28`
**Bukti:** `width: 36px; height: 36px; minHeight: 36px`. Di bawah 44×44 minimum. CSS `_accessibility.css:42-53` memaksa `min-height: 44px` pada `button`, tetapi inline style `minHeight: 36px !important`? Inline tidak !important, tapi min-height CSS `!important`? Cek: `.btn` min-height 44px tanpa !important. Inline `minHeight: 36px` menang karena specificity inline > class. Hasil: 36px.
**Impact:** Target sentuh di bawah standar, sulit untuk motor impairment.
**Fix:** ubah inline ke 44px atau hapus override dan biarkan CSS.

#### M3. `aria-expanded` pada parent menu item tidak disertai `aria-controls`
**Lokasi:** `SidebarNav.jsx:44-58`
**Bukti:** Button has `aria-expanded={isOpen}` tetapi tidak ada `aria-controls` pointing ke submenu `<ul>`. Submenu tidak punya `id`.
**Impact:** Screen reader tidak tahu submenu mana yang dikontrol.
**Fix:** beri `id` pada submenu dan `aria-controls` pada tombol.

#### M4. Hardcoded padding-top 112px/64px tidak konsisten dengan design token
**Lokasi:** `LayoutGlobal.jsx:95`
**Bukti:** `paddingTop: isDesktop ? "112px" : "64px"`. Design token `--header-height: 64px`, `--header-height-mobile: 58px`. 112px = header 64 + ? (topbar second row?). Tidak terdokumentasi; raw value.
**Impact:** Maintenance; drift jika header height berubah.
**Fix:** gunakan CSS var `var(--header-height)` dan dokumentasikan offset.

### 🟢 LOW

#### L1. Logo `alt="Logo"` generik
**Lokasi:** `SidebarNav.jsx:196`
**Bukti:** `alt="Logo"` tidak deskriptif.
**Fix:** `alt="Logo KKPUS"`.

#### L2. Redundant `aria-label` pada skip link
**Lokasi:** `LayoutGlobal.jsx:54`
**Bukti:** Link text sudah "Skip to main content"; `aria-label` sama. Tidak salah, hanya redundan.
**Fix:** hapus `aria-label` (opsional).

#### L3. Duplicate `.skip-link` definition di 3 file
**Lokasi:** `_accessibility.css:6`, `_components.css:389`, `admin-theme.css:10`
**Bukti:** Tiga definisi skip-link dengan nilai berbeda (z-index 9999 vs 100, bg hardcoded vs token). Cascade ambiguity.
**Fix:** konsolidasi ke satu definisi di `_accessibility.css`, hapus duplikat.

---

## 3. Ringkasan per repo

| Repo | Critical | High | Medium | Low |
|------|:--------:|:----:|:------:|:---:|
| admin.kkpus.id | 0 | 2 | 4 | 3 |
| kkpusid | — | — | — | — |
| api.kkpus.id | — | — | — | — |

Scope review ini hanya layout admin; repo lain tidak disentuh.
