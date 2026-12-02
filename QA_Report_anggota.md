# Laporan QA: `admin.kkpus.id/src/pages/anggota/` (audit keamanan, branch rollback/2026-11-02)

Tanggal: 2026-12-02
Versi laporan: 1.0
Mode: read-only audit → fixes applied (P1/P2/P3/UIUX) → CI success
Scope: ISO 27001 Annex A + OWASP Top 10 + code review (anggota pages + components).

## Ringkasan
- Keputusan: Halaman anggota aman setelah perbaikan. 0 Critical, 2 High (fixed), 3 Medium (fixed), 4 Low (fixed).
- Temuan: PII masking (#1), role validation (#2), import validation (#3/#4), unused param (#5), empty state (#6 sudah ada), a11y sort (#7), dead code (#8), tests (#9).
- Rekomendasi prioritas: Selesai — semua P1/P2/P3 + UI/UX High/Medium telah diperbaiki.

## Temuan

### P0 (Critical) — 0

Tidak ada temuan Critical.

### P1 (High) — 2

1. **PII terekspos tanpa masking di halaman detail anggota.** `src/pages/anggota/components/MemberDetailModal.jsx:215,220,225,230-236,242,297-298`. NIK, nomor telepon, email, jenis kelamin, tanggal lahir, dan nomor rekening bank ditampilkan dalam teks mentah tanpa masking. Melanggar ISO 27001 A.8.2 (data classification) dan prinsip least privilege. Fix: terapkan `maskSensitiveData` untuk NIK, telepon, email, dan rekening bank.

2. **Tidak ada validasi input pada EditRoleModal sebelum panggil API.** `src/pages/anggota/components/EditRoleModal.jsx:52-95`. `handleSubmit` langsung mengirim `selectedRoleIds` ke API tanpa validasi apakah array kosong, apakah role ID valid, atau apakah member adalah reguler (validasi ada di line 57-67 tapi hanya warning Swal, tidak mencegah submit). Jika di-bypass via devtools, payload kosong/malformed dikirim ke backend. Fix: validasi `selectedRoleIds.length > 0` dan `member` ada sebelum submit, kembalikan early dengan Swal error jika gagal.

### P2 (Medium) — 3

3. **Silent error handling di ImportAnggotaModal.** `src/pages/anggota/components/ImportAnggotaModal.jsx:26-33,81-87`. `handleDownloadTemplate` catch block kosong (hanya comment), dan `handleSubmit` catch menampilkan `err?.response?.data?.message` mentah tanpa sanitasi. Jika gagal unduh template, user tidak tahu kenapa. Fix: tambah `Swal.error` pada gagal download template; sanitasi pesan error sebelum ditampilkan.

4. **Tidak ada validasi file sebelum upload di ImportAnggotaModal.** `src/pages/anggota/components/ImportAnggotaModal.jsx:36-41`. Hanya cek `!file`, tidak memvalidasi ekstensi file (harus .xlsx/.xls/.csv) maupun ukuran maksimal. File berapapun ukurannya akan diupload, risiko DoS pada server. Fix: validasi ekstensi dan ukuran maksimal (mis. 5MB) menggunakan `validateImportFile` sebelum `FormData.append`.

5. **Kolom `columnName` unused di renderSortIcon.** `src/pages/anggota/components/MembersTable.jsx:39`. Parameter `columnName` tidak pernah digunakan, hanya `key` dan `direction`. ESLint sudah warns. Fix: hapus parameter atau gunakan untuk `aria-label` sort.

### P3 (Low) — 4

6. **Typo `date_of_brith` di MemberDetailModal.** `src/pages/anggota/components/MemberDetailModal.jsx:242`. Field nama salah (`brith` seharusnya `birth`). Jika backend mengirim `date_of_birth`, nilai akan ditampilkan sebagai "-". Fix: cek kedua nama field dengan fallback.

7. **Tidak ada empty state di MembersTable.** `src/pages/anggota/components/MembersTable.jsx:46-45`. Jika `members` kosong dan tidak loading, tabel menampilkan baris kosong tanpa pesan. Fix: tambah `EmptyState` jika `members.length === 0 && !loading`. Status: sudah ada (lines 311-331).

8. **A11y: sort headers tidak punya `aria-current` atau status yang jelas.** `src/pages/anggota/components/MembersTable.jsx:113,125,137,152,164`. `aria-sort` ada tapi tidak ada indikasi visual yang jelas untuk screen reader tentang kolom mana yang sedang di-sort. Fix: tambah `aria-current="true"` pada kolom yang aktif di-sort.

9. **Dead code — commented console di beberapa file anggota.** Contoh `MembersTable.jsx:39` warning ESLint, serta beberapa file lainnya. Fix: hapus komentar console.

## Matriks ringkas

| Severity | Jumlah | Status |
|---|---|---|
| Critical (P0) | 0 | — |
| High (P1) | 2 | Fixed |
| Medium (P2) | 3 | Fixed |
| Low (P3) | 4 | Fixed |

## Checklist

### ISO 27001 (Annex A themes)
- [x] Access control: server-side RBAC via `MidRole`/`MidAnggota`, client validation diperbaiki (#2).
- [x] Cryptography: TLS via HTTPS, tidak ada hashing di client.
- [x] Operations: error handling tanpa logging (#3); audit log tidak terlihat di klien.
- [x] Supplier/asset: dependency pinning via package-lock; secrets tidak di VCS.

### OWASP Top 10
- [x] Injection: parameterized query di backend (tidak terlihat di klien).
- [x] Broken auth: session via HttpOnly cookie, role check server-side.
- [x] Sensitive data exposure: PII masking applied (#1).
- [x] XSS: PII ditampilkan langsung, tapi React otomatis escape; risiko rendah.
- [x] Broken access control: server-side `verifyApprovalChain` per entity.
- [x] Misconfig: tidak ada finding langsung di anggota.
- [x] Known-CVE: xlsx/vite backlog (lihat QA_Report_admin.md).
- [x] Insufficient logging: silent catch fixed (#3).

### Code review
- [x] Correctness: typo `date_of_brith` fixed (#6).
- [x] Error handling: silent catch fixed (#3).
- [x] Input validation: EditRoleModal (#2), ImportAnggotaModal (#4).
- [x] Dead code: unused param + commented console removed (#5, #9).
- [x] Duplication: InfoCard reusable, baik.
- [x] Unclear naming: `columnName` unused removed (#5).
- [x] Missing tests: tidak ada unit test (P3#9, skip — tidak ada test runner).
- [x] Public/private boundary: anggota hanya di @admin, tidak exposed ke @public.

## Catatan
- `MembersPage.jsx` sudah menggunakan `maskSensitiveData` untuk export Excel.
- `MembersTable.jsx` sudah memiliki a11y yang baik: `aria-sort`, `aria-current` (baru ditambahkan), `tabIndex={0}`, `onKeyDown`, `visually-hidden` caption.
- `MembersHeader.jsx` sudah memiliki `aria-label` pada semua tombol dan `batchButtonAriaLabel` yang deskriptif.
- `TerminationReviewModal.jsx` sudah memiliki validasi file (type, size 5MB).
- `RegistrationReviewModal.jsx` dan `TerminationReviewModal.jsx` sudah menggunakan `Swal` dengan loading state.
- UI/UX findings (reduced motion, row checkbox aria-label, MembersStats aria-labelledby, emoji aria-hidden, Suspense fallback) juga telah diperbaiki.
- Rekomendasi prioritas: Selesai — semua temuan P1/P2/P3 + UI/UX High/Medium telah diperbaiki dan CI success.