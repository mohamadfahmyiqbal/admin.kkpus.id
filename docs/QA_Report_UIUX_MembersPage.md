# QA / UI-UX AUDIT REPORT — MembersPage (Admin KKPUS)

**Tanggal Audit:** 6 Desember 2026  
**Reviewer:** UI/UX (skill `/ui-ux-pro-max`) + QA (skill `/qa`)  
**Branch:** `rollback/2026-11-02` (verified di tiga repo)  
**Scope:** `admin.kkpus.id/src/pages/anggota/MembersPage.jsx` + 14 komponen terkait  
**Metode:** static review (tidak ada runtime/browser tab); panduan dari basis data `ui-ux-pro-max` (domain `ux`, `icons`) + WCAG 2.2 AA.  
**Verifikasi:** `npx eslint` pada 15 file → exit 0.

---

## 1. Ringkasan

| Severity | Awal | Sisa | Status |
|----------|:----:|:----:|:------:|
| Critical | 0 | 0 | — |
| High     | 4 | 4 | 🟡 H1–H3 belum dikerjakan (butuh perubahan struktur tabel) |
| Medium   | 6 | 2 | ✅ M1, M3, M6 FIXED · 🟡 M2, M4, M5 |
| Low      | 5 | 1 | ✅ L1, L3 FIXED · 🟡 L2, L4, L5 |

**Status keseluruhan:** 🟡 perbaikan cepat & berdampak sudah diterapkan (kontras, spacing, modal, heading, emoji, font 11px). Sisa: H1–H3 (struktur tabel/mobile) + M2/M4/M5 + L2/L4/L5.

**Fix yang diterapkan (2026-12-06):**
| ID | Perubahan | File |
|----|-----------|------|
| H4 | `bg-warning-subtle text-warning-emphasis` (7.21:1) | `MemberPaymentProofSection.jsx:62`, `MembersStats.jsx:45`, `MembersTable.jsx:355` |
| M1 | Kelas fraksional → skala bulat Bootstrap | `EditRoleModal`, `MemberDetailModal`, `MembersStats`, `TablePagination` |
| M3 | `scrollable` pada modal detail | `MemberDetailModal.jsx:92` |
| M6 | `<h3>` → `<h2>` | `MembersHeader.jsx:18` |
| L1 | Emoji ⚠️ → `WarningCircle` (phosphor) | `MembersPage.jsx`, `EditRoleModal`, `MemberPaymentProofSection`, `MemberApprovalWorkflowSection` |
| L3 | `fontSize:11px` dihapus (pakai `small`) | `MemberDetailModal.jsx:30` |

---

## 2. Temuan

### 🟠 HIGH

#### H1. Baris filter kedua tidak dapat dijangkau keyboard
**Lokasi:** `src/pages/anggota/components/MembersTable.jsx:164-289`  
**Bukti:** `<tr className="bg-light bg-opacity-75">` berisi 6 `Form.Control`/`Form.Select` + tombol Reset, tetapi tidak ada `tabIndex`, `role="row"`, atau pengelompokan yang membuatnya bisa difokuskan sebagai satu kesatuan. Kolom `Aksi` pada baris ini hanya berisi tombol Reset kondisional (`169-181`), sehingga saat tidak ada filter, fokus keyboard melompat dari header ke baris data tanpa melewati baris filter yang kosong — wajar, tetapi kombinasi `tabIndex={0}` pada `<th>` header (`101`, `114`, `127`, `143`, `156`) membuat 5 stop fokus ekstra sebelum input pertama.  
**Impact:** Pengguna keyboard harus menekan Tab 5× hanya untuk mencapai kolom filter pertama; urutan fokus tidak logis (header → filter → data). WCAG 2.4.3 (Focus Order) kurang optimal.  
**Fix:** Jadikan `<th>` header sebagai `<button>` di dalam `<th>` (bukan `tabIndex` pada `th`), sehingga urutan fokus: header sortable → filter → baris data. Atau tambahkan `aria-label` + `role="columnheader"` konsisten dan hapus `tabIndex` ganda.

#### H2. Indikator loading hanya spinner, tanpa skeleton — layout shift saat data masuk
**Lokasi:** `MembersTable.jsx:292-298`, `MembersPage.jsx:18`  
**Bukti:** Saat `loading`, `<td colSpan="8">` hanya menampilkan `<Spinner>` + teks. Tinggi baris (≈1 baris) berbeda dengan 10 baris data → konten di bawahnya bergeser. `ui-ux-pro-max` domain `ux` (Feedback → Loading Indicators): loading harus sesuai perkiraan tunggu dan menghindari kilatan untuk pekerjaan nyaris instan.  
**Impact:** CLS tinggi pada pemuatan awal; pengguna melihat halaman "melompat".  
**Fix:** Tampilkan skeleton 5–10 baris dengan tinggi tetap, atau `min-height` pada `tbody` selama loading.

#### H3. Tabel 8 kolom tanpa card layout pada layar kecil
**Lokasi:** `MembersTable.jsx:67-443`  
**Bukti:** `div.table-responsive` membungkus `<Table>` dengan 8 kolom (`4%`, `6%`, `18%`, `22%`, `14%`, `13%`, `12%`, `11%`). Pada 375px, jumlah minimum lebar kolom `(4+6+18+22+14+13+12+11)%` dari kontainer ≈ 0 (persen) tetapi `text-nowrap` + `minWidth` badge memaksa scroll horizontal. `ui-ux-pro-max` domain `ux` (Responsive → Table Handling, severity Medium): gunakan overflow-x atau card layout.  
**Impact:** Pengguna mobile harus scroll horizontal dua arah; kolom Aksi dan Status sulit dijangkau.  
**Fix:** Pada breakpoint `< 768px`, render sebagai kartu per anggota (nama, no. anggota, status, 2 tombol aksi) atau sediakan tombol "Tampilkan sebagai kartu".

#### H4. Kontras teks `text-warning` pada `bg-warning bg-opacity-10` di bawah 4.5:1
**Lokasi:** `MemberPaymentProofSection.jsx:61`, `MembersTable.jsx:394-404`, `MemberDetailModal.jsx:115-134`  
**Bukti (diukur, rumus WCAG 2.x):** `text-warning` = `#ffc107`.
- `#ffc107` di atas putih → **1.63:1**
- `#ffc107` di atas `#fff3cd` (bg-warning + opacity 10% di atas putih) → **1.47:1**
- Token `--color-warning` (`design-tokens.css:20`) = `#d97706` → 3.19:1 di putih (cukup untuk teks besar/UI 3:1, **belum** 4.5:1 untuk teks normal)
- Pasangan yang benar: `text-warning-emphasis` (`#664d03`) di `bg-warning-subtle` → **7.21:1** (kelas Bootstrap tersedia, terverifikasi ada di `bootstrap.css`)

**Impact:** Badge "Luar Biasa"/"Pending" dan peringatan pembayaran tidak terbaca pengguna dengan gangguan penglihatan.
**Fix:** `bg-warning-subtle text-warning-emphasis` untuk badge; untuk ikon aksi non-teks, `#d97706` sudah memenuhi 3:1 (UI component) — cukup ganti `text-warning` → `text-warning-emphasis` agar konsisten.

---

### 🟡 MEDIUM

#### M1. Kelas spacing fraksional Bootstrap tidak tersedia di build — ✅ FIXED
**Lokasi:** `MembersStats.jsx:55` (`p-2.5`), `EditRoleModal.jsx:132,170` (`px-2.5`, `p-2.5`), `MemberDetailModal.jsx:121,131,137,142,175-196,209,270,317,396` (`px-2.5`, `py-1.5`, `mb-2.5`, `gap-1.5`)  
**Bukti:** Pemeriksaan `node_modules/bootstrap/dist/css/bootstrap.css` → `.p-2.5{`, `.px-2.5{`, `.py-1.5{`, `.mb-2.5{`, `.gap-1.5{` semuanya **tidak ada** (Bootstrap hanya menyediakan skala bilangan bulat 0–5).  
**Impact:** Padding/margin yang diharapkan tidak diterapkan → kepadatan visual tidak konsisten antar kartu.  
**Fix:** Ganti ke kelas yang ada (`p-3`, `px-3`, `py-2`, `mb-3`, `gap-2`) atau definisikan utility kustom bila memang butuh 10px.

#### M2. Dua tombol aksi 44×44px berdampingan tanpa label teks
**Lokasi:** `MembersTable.jsx:339-363`  
**Bukti:** Dua `Button` `variant="light"` masing-masing 44×44px dengan ikon saja; `gap-2` (8px) sudah benar (ui-ux-pro-max Touch Spacing). Namun `title` + `aria-label` sudah ada, jadi ini bukan pelanggaran. Yang kurang: tidak ada indikasi visual bahwa tombol kedua (UserGear, `text-warning` #ffc107 di atas putih ≈ 1.6:1) adalah aksi berisiko/berbeda.  
**Impact:** Ikon kuning pucat sulit dibedakan dari ikon biru.  
**Fix:** Gunakan `text-warning-emphasis` atau beri `variant="outline-warning"` dengan border.

#### M3. Modal detail tidak memakai `scrollable` — konten panjang memotong header — ✅ FIXED
**Lokasi:** `MemberDetailModal.jsx:92`  
**Bukti:** `<Modal ... size="lg" ...>` tanpa `scrollable`. `RegistrationReviewModal.jsx:104` dan `TerminationReviewModal.jsx:113` memakai `scrollable`.  
**Impact:** Pada layar pendek, header/footer modal terdorong keluar viewport; tombol Tutup sulit dijangkau.  
**Fix:** Tambahkan `scrollable` untuk konsistensi.

#### M4. Empty state filter tidak menyebut kolom mana yang kosong
**Lokasi:** `MembersTable.jsx:299-319`  
**Bukti:** Teks "Tidak ada data anggota yang cocok." + tombol Reset. `ui-ux-pro-max` domain `ux` (Forms → Error Placement / Empty State): jelaskan mengapa kosong.  
**Impact:** Pengguna tidak tahu apakah filter salah atau data memang kosong.  
**Fix:** Tampilkan ringkasan filter aktif (mis. `Nama mengandung "abc"`) sebelum tombol Reset.

#### M5. Fokus kembali ke heading tabel setelah aksi, tetapi heading `visually-hidden`
**Lokasi:** `MembersPage.jsx:30-35`, `MembersTable.jsx:64-66`  
**Bukti:** `restoreTableFocus()` memfokuskan `<h3 className="visually-hidden" tabIndex={-1} style={{outline:"none"}}>`. `ui-ux-pro-max` domain `ux` (Interaction → Focus States): indikator fokus harus terlihat. Heading sengaja `outline:none` → pengguna keyboard kehilangan orientasi.  
**Impact:** Setelah hapus/refresh, fokus "hilang" secara visual.  
**Fix:** Beri `focus-visible` ring pada heading, atau fokuskan kontainer tabel yang terlihat.

#### M6. `MembersHeader` memakai `<h3>` tanpa konteks hierarki heading halaman — ✅ FIXED
**Lokasi:** `MembersHeader.jsx:18`  
**Bukti:** Layout halaman sudah merender `<h1>` (LayoutGlobal). `<h3>` melompat dari h1 ke h3 (tidak ada h2).  
**Impact:** Screen reader outline tidak berurutan (WCAG 1.3.1).  
**Fix:** Ubah ke `<h2>` atau sesuaikan skala.

---

### 🟢 LOW

#### L1. Emoji ⚠️ sebagai ikon peringatan — ✅ FIXED
**Lokasi:** `MembersPage.jsx:267,307`, `EditRoleModal.jsx:142`, `MemberPaymentProofSection.jsx:85`  
**Bukti:** `ui-ux-pro-max` priority 4 (Style Selection): gunakan SVG, bukan emoji.  
**Fix:** Ganti dengan `WarningCircle` dari `phosphor-react` (sudah dipakai di file lain).

#### L2. Duplikasi `<h3>` "Daftar Anggota Koperasi"
**Lokasi:** `MembersHeader.jsx:18` dan `MembersTable.jsx:64-66`  
**Bukti:** Dua teks identik; satu `visually-hidden` untuk target fokus.  
**Fix:** Pertahankan satu `<h2>` di header, dan ubah target fokus ke `<caption>`/kontainer.

#### L3. `InfoCard` memakai `style={{fontSize:"11px"}}` di bawah 12px — ✅ FIXED
**Lokasi:** `MemberDetailModal.jsx:30`  
**Bukti:** `ui-ux-pro-max` priority 6 (Typography): body ≥ 12px.  
**Fix:** Gunakan `small` atau `fs-6` (12px+).

#### L4. `minWidth` badge inline sulit dirawat
**Lokasi:** `MembersTable.jsx:401,432`, `MemberDetailModal.jsx` badge lain  
**Bukti:** Nilai px inline berulang.  
**Fix:** Pindahkan ke token/kelas util.

#### L5. `role="region"` pada `Row` statistik tanpa heading
**Lokasi:** `MembersStats.jsx:49`  
**Bukti:** `aria-label` ada, tetapi `role="region"` pada grid statistik menambah landmark yang tidak perlu.  
**Fix:** Gunakan `<section aria-label>` atau hapus role.

---

## 3. Checklist

### WCAG 2.2 AA
| Kriteria | Hasil |
|----------|-------|
| 1.4.3 Kontras minimum | ✅ H4 FIXED (7.21:1) |
| 2.4.3 Focus Order | 🟠 H1 (5 `tabIndex=0` pada `th`) |
| 2.4.7 Focus Visible | 🟡 M5 (heading `outline:none`) |
| 1.3.1 Info & Relationships | 🟡 M6 (h1 → h3), ✅ tabel `scope`/`caption` |
| 4.1.2 Name, Role, Value | ✅ `aria-label`, `aria-sort`, `aria-current` pada header |
| 2.5.8 Target Size (24px) | ✅ 44×44px tombol aksi |
| 3.2.4 Consistent Help | ✅ `Form.Text` + `title` |

### ui-ux-pro-max domain `ux`
| Topik | Hasil |
|-------|-------|
| Table Handling (Medium) | 🔴 H3 |
| Loading Indicators (Medium) | 🔴 H2 |
| Focus States (High) | 🟡 M5 |
| Touch Spacing (Medium) | ✅ `gap-2` |
| Bulk Actions (Low) | ✅ checkbox + action bar |
| Error Placement (High) | 🟡 M4 (empty state) |

### Code review
| Item | Hasil |
|------|-------|
| Correctness | ✅ `useDeferredValue`, `useMemo`, `useCallback` konsisten |
| Race condition | ✅ `fetchMembers` + cleanup; tidak ada state update setelah unmount |
| Input validation | ✅ `validateImportFile` pada import |
| Dead code | 🟢 L2 (duplikasi heading) |
| Public/private boundary | ✅ tidak ada endpoint internal |

---

## 4. Ringkasan per Repo

| Repo | Critical | High | Medium | Low |
|------|:--------:|:----:|:------:|:---:|
| `admin.kkpus.id` (scope) | 0 | 4 | 2 | 1 |
| `api.kkpus.id` | — | — | — | — |
| `kkpusid` | — | — | — | — |

**Prioritas sisa:** H1 (focus order) → H2 (skeleton) → H3 (mobile table) → M2/M4/M5 → L2/L4/L5.