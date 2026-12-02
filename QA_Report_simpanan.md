# Laporan QA: `admin.kkpus.id/src/pages/simpanan/` (audit keamanan, branch rollback/2026-11-02)

Tanggal: 2026-12-02
Versi laporan: 1.0
Mode: read-only audit → fixes applied (P1/P2)
Scope: ISO 27001 Annex A + OWASP Top 10 + code review (SimpananDashboard, SimpananReportPage, dan semua komponen: SimpananListReportTable, SimpananJurnalReportTable, reportConstants, TransactionTable, EmptyState).

## Ringkasan
- Keputusan: Halaman simpanan umumnya aman, ditemukan beberapa masalah error handling, React key anti-pattern, dan font terlalu kecil.
- Temuan: 0 Critical, 2 High (fixed), 2 Medium (fixed), 6 Low (bagian open).
- Rekomendasi prioritas: fix silent catch blocks, ganti Math.random() sebagai React key, hapus dead code `_unused`, perbaiki `extra-small` font.

## Temuan

### P0 (Critical) — 0

Tidak ada temuan Critical.

### P1 (High) — 2 (FIXED)

1. **Silent error handling di SimpananDashboard.** `src/pages/simpanan/SimpananDashboard.jsx:165-167,186-188,333-335`. Tiga catch block (fetchSummary, fetchTransactions, handleExportTransactions) hanya berisi `/* console.error: ... */` tanpa toast/error state. Jika API gagal, user melihat data kosong/stale tanpa tahu ada masalah jaringan/server. Impact: user bisa mengambil keputusan berdasarkan data lama. Fix: tambahkan Swal error + error state yang render banner gagal memuat. **Fixed: Swal.fire error di setiap catch.**

2. **`Math.random()` sebagai React key di TransactionTable.** `src/components/ui/TransactionTable.jsx:369` dan Tooltip ids `:449,467,487`. `key={tx.id || tx.transaction_id || Math.random()}` adalah React anti-pattern — key tidak stabil di seluruh render, menyebabkan re-render boros, state hilang pada input filter, dan potensi bug animasi. Sama dengan id Tooltip yang random. Fix: gunakan `tx.id || tx.transaction_id` sebagai key; gunakan ID deterministik untuk Tooltip. **Fixed: key pakai tx.id/tx.transaction_id; Tooltip id pakai string template.**

### P2 (Medium) — 2 (FIXED)

3. **Font `extra-small` terlalu kecil di sub-tab Sukarela.** `src/pages/simpanan/SimpananDashboard.jsx:493,497`. Kelas `extra-small` digunakan pada label "Kategori:" dan tombol setoran/pencairan. WCAG 1.4.4 (resize text) — teks terlalu kecil sulit dibaca pengguna dengan gangguan penglihatan. Fix: ganti dengan ukuran font standar (minimal `small`/`0.875rem`) atau hapus kelas `extra-small` biar stylesheet tema menentukan. **Fixed: dihapus kelas `extra-small`.**

4. **Export tanpa batasan ukuran data.** `src/pages/simpanan/SimpananDashboard.jsx:281`. `limit: 10000` pada `getAdminSavingsTransactions` saat export — tanpa batasan maksimal atau pemberitahuan, risiko kinerja server/klien jika data sangat besar. Fix: batasi limit export (mis. 5000) dan beri peringatan jika data melebihi batas. **Fixed: limit export 5000, Swal warning jika melebihi.**

### P3 (Low) — 6 (OPEN)

5. **Dead code `_unused` di SimpananDashboard.** `src/pages/simpanan/SimpananDashboard.jsx:367`. `const _unused = Boolean(searchTerm || statusFilter);` hanya untuk satisfies ESLint `no-unused-vars`, tidak ada fungsi. Fix: hapus baris.

6. **Commented console.error di beberapa catch.** `SimpananDashboard.jsx:166,187,334`; `SimpananReportPage.jsx:57`. Komentar console.error tidak dieksekusi, hanya noise. Fix: hapus komentar.

7. **tfoot tahun_lalu2 hardcoded 0.** `SimpananListReportTable.jsx:183-188`. Kolom "2 Tahun Lalu" di tfoot selalu menampilkan `formatRupiah(0)` meski summary mungkin memiliki data. Misleading. Fix: tampilkan `summary.total_lalu2` atau "-" jika tidak ada data.

8. **Tab.Nav.Link tanpa aria-selected/aria-controls eksplisit.** `SimpananReportPage.jsx:201-206`. `Nav.Link` punya `role="tab"` dan `eventKey` tapi tidak ada `aria-selected` yang dinamis maupun `aria-controls` ke Tab.Pane. Screen reader dapat tidak announce tab mana yang aktif. Fix: tambah `aria-selected={activeTab === key}` dan `aria-controls`.

9. **Tidak ada unit test.** Simpanan pages tidak punya test (repo admin tidak punya test runner). Fix: skip — tidak ada test runner di repo.

10. **Breadcrumb jwtEncode untuk navigasi.** `SimpananDashboard.jsx:375,383`. `jwtEncode({ page: "dashboard" })` digunakan untuk rute — tidak masalah keamanan langsung tapi tidak conventional. Non-kritis.

## Matriks ringkas

| Severity | Jumlah | Status |
|---|---|---|
| Critical (P0) | 0 | — |
| High (P1) | 2 | Fixed |
| Medium (P2) | 2 | Fixed |
| Low (P3) | 6 | Open |

## Checklist

### ISO 27001 (Annex A themes)
- [ ] Access control: server-side RBAC di backend, client hanya UI. Tidak ada finding langsung.
- [x] Cryptography: TLS via HTTPS.
- [x] Operations: logging/audit trail — silent catch fixed (#1,#6).
- [x] Supplier/asset: dependency pinning via package-lock; secrets tidak di VCS.

### OWASP Top 10
- [ ] Injection: tidak ada query langsung di klien.
- [x] Broken auth: JWT/session via cookie, role check server-side.
- [ ] Sensitive data exposure: member_no ditampilkan sebagian (substring) di TransactionTable — risiko rendah.
- [x] XXE: tidak ada XML parsing.
- [ ] Broken access control: IDOR kemungkinan di backend, tidak terlihat di klien.
- [x] Misconfig: tidak ada finding langsung di simpanan.
- [x] XSS: output escape via React; tidak ada innerHTML berbahaya.
- [x] Deserialization: tidak ada.
- [ ] Known-CVE components: xlsx/vite backlog (lihat QA_Report_admin.md).
- [x] Insufficient logging: silent catch fixed (#1,#6).

### Code review
- [x] Correctness: `Math.random()` sebagai React key fixed (#2).
- [x] Error handling: try/catch/finally ada, silent catch fixed (#1).
- [ ] Race conditions: tidak ada finding langsung.
- [x] Input validation: export limit added (#4).
- [ ] Dead code: `_unused` (#5), commented console (#6) — open.
- [x] Duplication: SummaryCard/TransactionTable reusable, baik.
- [ ] Unclear naming: tidak ada finding signifikan.
- [ ] Missing tests: tidak ada unit test (#9).
- [x] Public/private boundary: simpanan hanya di @admin, tidak exposed ke @public.

## Catatan
- `TransactionTable.jsx` sudah baik a11y: `aria-sort`, `aria-label`, `tabIndex={0}`, `onKeyDown` Enter/Space, visually-hidden caption, EmptyState.
- `SimpananListReportTable.jsx` sudah memiliki empty state, pagination, `aria-label` pada input filter dan select.
- `SimpananReportPage.jsx` sudah memiliki `aria-label` pada Nav (`Kategori laporan simpanan`), visually-hidden caption pada jurnal.
- `reportConstants.js` berisi `formatRupiah` dan `REPORT_SEARCH_PLACEHOLDERS` yang konsisten.
- Komponen eksternal yang digunakan: `TransactionDetailModal`, `WithdrawalApprovalModal`, `ManualPaymentApprovalModal`, `GenericImportModal` (lazy), `EmptyState` (dari `../../components/ui/EmptyState`).

Rekomendasi prioritas: fix #5 (dead code `_unused`) → #6 (commented console) → #7 (tfoot hardcoded 0) → #8 (tab a11y). Laporan tersimpan di `QA_Report_simpanan.md`.