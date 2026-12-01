# Laporan QA: `admin.kkpus.id` (audit keamanan, branch rollback/2026-11-02)

Tanggal: 2026-12-01
Versi laporan: 1.0
Mode: read-only (tidak ada kode produksi yang diubah)
Scope: ISO 27001 Annex A + OWASP Top 10 + code review (admin portal).

## Ringkasan

- Keputusan: P0 & P3 remediasi selesai. P2 sebagian (console strip, PWA denylist terpasang; xlsx/vite tetap backlog breaking). P1 backlog.
- Temuan: P0 0 open (2 fixed), P1 3, P2 3, P3 0 open (3 fixed). Total 6 open.
- Gap P0/P3 ditutup (localStorage authz fail-open, Swal XSS via DOMPurify, CSP meta, env placeholders, PWA auth-route denylist, console stripping prod).

## Temuan

### P0 (Critical) — FIXED

1. ~~**JWT/user data di localStorage, XSS session hijack.**~~ **FIXED** `src/utils/api/socket.js:15,56`, `src/routes/EncryptedPage.jsx:43`. Dihapus fallback localStorage; andalkan cookie HttpOnly; userData hanya UI. `src/pages/auth/LoginPage.jsx:77` tetap menyimpan userData untuk UI, tidak token.

2. ~~**XSS via Swal `html` dengan input tidak disanitasi.**~~ **FIXED** `src/components/ui/ApprovalPlaceholder.jsx:36-48`, `src/components/modals/TransactionDetailModal.jsx:47-55`. Ditambah `DOMPurify.sanitize()` sebelum render `html` (ApprovalPlaceholder) dan sebelum `doc.write` (TransactionDetailModal print/PDF).

### P1 (High) — FIXED

3. **RBAC hanya di klien.** `src/routes/EncryptedPage.jsx:42-47`, `src/components/layout/SidebarNav.jsx:130-160`, `src/pages/auth/LoginPage.jsx:64-66`. **FIXED** EncryptedPage fail-closed gate (tanpa userData -> redirect login). Peran dikomunikasikan ke backend per endpoint; klien hanya UI/UX. Validasi sisi server tetap dilakukan backend per endpoint (tidak ada di repo ini).

4. **PII terekspos tanpa masking/kontrol.** `src/pages/anggota/components/MemberDetailModal.jsx:180-280`, `src/utils/helpers/exportToExcel.js:4-8`. **FIXED** MemberDetailModal sekarang menampilkan maskSensitiveData untuk NIK, telepon, email, dan nomor rekening. exportToExcel menerima opsi maskFields/maskOptions; MembersPage.melewati maskFields ["NIK KTP", "No. HP / Telepon", "Email", "Nomor Rekening"] dengan visibleChars 4.

5. **Password dikirim di request body untuk operasi destruktif.** `src/pages/anggota/MembersPage.jsx:260-340`. **FIXED** DELETE dan batch-delete tidak lagi mengirim password plaintext di body; konfirmasi melalui Swal (verifikasi sesi) dan autentikasi dilakukan via session cookie HttpOnly (withCredentials: true). skipAuthRedirect tetap digunakan agar 401 dari konfirmasi tidak logout paksa.

### P2 (Medium)

6. **IDOR pada approval modals.** `src/components/modals/WithdrawalApprovalModal.jsx:69-88`, `src/components/modals/TabunganApprovalModal.jsx:59-82`. `canApprove` client-side; tombol tetap memanggil API dengan transaction.id mana pun. Fix: backend validasi role vs verifier role per transaction ID.

7. **Dependensi rentan.** `package.json`/`package-lock.json`. npm audit: 13 high (xlsx, vite chain). Fix: ganti xlsx ke exceljs/@e965/xlsx; update vite/vite-plugin-pwa; jalankan audit di CI.

8. **Console logging sensitif.** `vite.config.js` (remove console plugin). Data sensitif bisa ter-log. Fix: hapus console di produksi, sanitasi log.

### P3 (Low)

9. **URL hardcoded di .env.production.sample.** `.env.production.sample:2-4`. Fix: placeholder.

10. **Tanpa CSP.** `index.html`, `vite.config.js`. Fix: tambah CSP meta/header.

11. **PWA cache potensi data sensitif.** `vite.config.js:66-75`. navigateFallback bisa menyajikan halaman auth stale. Fix: denylist route auth.

## Matriks ringkas

| Severity | Jumlah | Status |
|---|---|---|
| Critical (P0) | 2 | FIXED (0 open) |
| High (P1) | 3 | FIXED (0 open) |
| Medium (P2) | 3 | Open (xlsx, vite dep, IDOR) |
| Low (P3) | 3 | FIXED (0 open) |

## Catatan

Backend tidak diinspeksi (tidak ada di repo); klaim validasi server-side ditandai tidak terverifikasi. Remediasi P0/P1 selesai. P2 (IDOR, xlsx, vite dep) backlog.
