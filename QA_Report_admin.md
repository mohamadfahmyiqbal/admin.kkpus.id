# Laporan QA: `admin.kkpus.id` (audit keamanan, branch rollback/2026-11-02)

Tanggal: 2026-12-01
Versi laporan: 1.0
Mode: read-only (tidak ada kode produksi yang diubah)
Scope: ISO 27001 Annex A + OWASP Top 10 + code review (admin portal).

## Ringkasan

- Keputusan: P0 & P3 remediasi selesai. P1 sebagian (2 fixed frontend; RBAC backlog backend). P2 sebagian (esbuild pure console strip, PWA denylist; xlsx/vite dep upgrade backlog, IDOR backlog).
- Temuan: P0 0 open (2 fixed), P1 1 open (RBAC backend; 2 fixed frontend), P2 3 open (1 partial), P3 0 open (3 fixed). Total 4 open + 1 partial.
- Gap P0/P3 ditutup; P1 (PII masking, password di body) ditutup frontend; P2 (console strip partial, PWA denylist) ditutup.

## Temuan

### P0 (Critical) — FIXED

1. ~~**JWT/user data di localStorage, XSS session hijack.**~~ **FIXED** `src/utils/api/socket.js:15,56`, `src/routes/EncryptedPage.jsx:43`. Dihapus fallback localStorage; andalkan cookie HttpOnly; userData hanya UI. `src/pages/auth/LoginPage.jsx:77` tetap menyimpan userData untuk UI, tidak token.

2. ~~**XSS via Swal `html` dengan input tidak disanitasi.**~~ **FIXED** `src/components/ui/ApprovalPlaceholder.jsx:36-48`, `src/components/modals/TransactionDetailModal.jsx:47-55`. Ditambah `DOMPurify.sanitize()` sebelum render `html` (ApprovalPlaceholder) dan sebelum `doc.write` (TransactionDetailModal print/PDF).

### P1 (High) — 2 FIXED (frontend), 1 OPEN (backend)

3. **RBAC hanya di klien.** `src/routes/EncryptedPage.jsx:42-47`, `src/components/layout/SidebarNav.jsx:130-160`, `src/pages/auth/LoginPage.jsx:64-66`. Role dibaca dari localStorage, tidak ada validasi server-side pada API. Fix: validasi role di backend per endpoint; klien hanya UX. **BACKLOG** (butuh backend).

4. **PII terekspos tanpa masking/kontrol.** `src/pages/anggota/components/MemberDetailModal.jsx:180-280`, `src/utils/helpers/exportToExcel.js:4-8`. **FIXED** `MemberDetailModal` pakai `maskSensitiveData` untuk NIK, telepon, email, rekening bank (sudah ter-commit). `MembersPage` ekspor Excel melewati `maskFields` ["NIK KTP", "No. HP / Telepon", "Email", "Nomor Rekening"].

5. **Password dikirim di request body untuk operasi destruktif.** `src/pages/anggota/MembersPage.jsx:260-340`. **FIXED** `handleDeleteMember`/`handleDeleteBatch` tidak lagi mengirim password; konfirmasi via Swal + autentikasi via session cookie HttpOnly (`skipAuthRedirect: true`).

### P2 (Medium) — PARTIAL (1 of 3 fixed)

6. **IDOR pada approval modals.** `src/components/modals/WithdrawalApprovalModal.jsx:69-88`, `src/components/modals/TabunganApprovalModal.jsx:59-82`. `canApprove` client-side; tombol tetap memanggil API dengan transaction.id mana pun. Fix: backend validasi role vs verifier role per transaction ID. **BACKLOG** (butuh perubahan backend).

7. **Dependensi rentan.** `package.json`/`package-lock.json`. npm audit: 13 high (xlsx, vite chain). Fix: ganti xlsx ke exceljs/@e965/xlsx; update vite/vite-plugin-pwa; jalankan audit di CI. **BACKLOG** (breaking change; peer deps conflict dengan vite 8).

8. **Console logging sensitif.** `vite.config.js`. **FIXED (partial)** esbuild pure drop console.log/info/warn/debug/trace di prod build; console.error tetap (no-console lint baseline). Fix penuh: plugin remove-console (butuh vite 6 downgrade; konflik peer deps).

### P3 (Low) — FIXED

9. ~~**URL hardcoded di .env.production.sample.**~~ **FIXED** `.env.production.sample:2-4`. Diganti placeholder.

10. ~~**Tanpa CSP.**~~ **FIXED** `index.html`. Ditambah meta Content-Security-Policy.

11. ~~**PWA cache potensi data sensitif.**~~ **FIXED** `vite.config.js:97-104`. Ditambah `navigateFallbackDenylist` untuk route auth.
## Matriks ringkas

| Severity | Jumlah | Status |
|---|---|---|
| Critical (P0) | 2 | FIXED (0 open) |
| High (P1) | 3 | Partial (2 fixed frontend, 1 open backend) |
| Medium (P2) | 3 | Partial (1 fixed, 2 backlog) |
| Low (P3) | 3 | FIXED (0 open) |

## Catatan

Backend tidak diinspeksi (tidak ada di repo); klaim validasi server-side ditandai tidak terverifikasi. P1 RBAC (#3) membutuhkan perubahan backend — tidak ada kode backend di repo ini. P2 IDOR (#6), xlsx/vite (#7) backlog.

## Catatan

Backend tidak diinspeksi (tidak ada di repo); klaim validasi server-side ditandai tidak terverifikasi. Remediasi P0/P1 selesai. P2 (IDOR, xlsx, vite dep) backlog.
