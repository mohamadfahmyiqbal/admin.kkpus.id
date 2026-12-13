---
name: functional-audit
description: >-
  Audit fungsionalitas untuk kkpus (api.kkpus.id, admin.kkpus.id, kkpusid).
  Verifikasi business logic, endpoint status codes, request/response validation,
  auth/role-based access, database integritas, error handling, dan konfigurasi.
  Use when auditing application functionality, reviewing new feature behavior,
  or verifying end-to-end user flows before release.
license: MIT
metadata:
  author: Agent Skills Contributors
  version: "1.0.0"
  repoRoot: "D:/kkpus"
  lastUpdated: "December 2026"
---

# Functional Audit — kkpus

## Purpose

Audit fungsionalitas aplikasi kkpus untuk memastikan business logic berjalan
benar, endpoint mengembalikan status code yang tepat, validasi request/response
berlaku, auth & role-based access bekerja, integritas database terjaga, error
handling sesuai spesifikasi, dan konfigurasi aman & tepat.

## When to Apply

- Audit fitur baru sebelum rilis
- Verifikasi business logic setelah refactor
- Review request/response contract antara frontend dan backend
- Audit auth/role-based access control (RBAC) di endpoint
- Verifikasi integritas transaksi database
- Audit error handling & fallback behavior
- Review konfigurasi environment & feature flags

## Key Areas

### Business Logic

- **Hitungan & biaya**: Pastikan rumus biaya, potongan, dan total sesuai spesifikasi
- **Status lifecycle**: Pastikan transisi status (pending → approved → rejected, dst.) valid dan tidak bisa dilewati
- **Batasan waktu**: Pastikan expiry, timeout, dan window waktu berlaku (mis. coupon expiry, session timeout)
- **Kondisional**: Semua cabang `if/else` dan `switch` ditangani, termasuk default case
- **Rounding & presisi**: Angka desimal (uang, persen) ditangani konsisten

### API Endpoint

- **Status code**: Setiap endpoint mengembalikan status code yang tepat (200, 201, 204, 400, 401, 403, 404, 409, 422, 500)
- **Request validation**: Semua field wajib divalidasi (tipe, panjang, format, range)
- **Response shape**: Response konsisten (data, error, meta) sesuai kontrak dokumentasi
- **Idempotency**: Endpoint mutatif (POST/PUT/DELETE) aman jika dipanggil ulang
- **Rate limiting**: Endpoint sensitif (login, register, forgot-password) dilindungi rate limit
- **Pagination**: List endpoint mendukung `limit`/`offset` atau `page`/`per_page` dengan batas maksimal

### Auth & Role-Based Access Control (RBAC)

- **Autentikasi**: Setiap endpoint yang butuh login memvalidasi JWT/session sebelum eksekusi
- **Otorisasi**: Role dicek di server-side, tidak hanya di klien
- **Least privilege**: User hanya bisa mengakses resource miliknya atau role yang diizinkan
- **IDOR**: Tidak ada IDOR — user tidak bisa mengakses resource milik user lain melalui parameter ID
- **Token**: JWT divalidasi (signature, expiry, issuer), tidak bisa diperpanjang secara sembarangan
- **Password**: Hash menggunakan bcrypt/argon2, tidak disimpan plainteks
- **Public boundary**: `@public` (kkpusid) tidak mengekspos endpoint internal atau admin

### Database Integritas

- **Transaksi**: Operasi multi-tabel dibungkus dalam transaksi (commit/rollback atomic)
- **Constraint**: Foreign key, unique, not-null constraint berlaku di tingkat DB
- **Query injection**: Semua query menggunakan parameterized query / prepared statement
- **Soft delete**: Record tidak langsung dihapus jika memakai soft delete, `deleted_at` diisi
- **Backup**: Strategi backup dan restore teruji untuk data produksi

### Error Handling

- **Error response**: Error dikembalikan dengan format standar (kode, message, detail)
- **Tidak bocor**: Stack trace, path internal, dan detail sensitif tidak muncul di response klien
- **Fallback**: Saat layanan eksternal down, aplikasi tetap responsif dengan fallback yang wajar
- **Logging**: Error penting dicatat ke log dengan konteks cukup (request ID, user ID, endpoint) tanpa PII
- **Graceful degradation**: Fitur non-essensial tidak membuat aplikasi crash saat gagal

### Integrasi Eksternal

- **Third-party call**: Semua panggilan ke layanan eksternal (email, SMS, payment gateway, proxy) memiliki timeout dan retry
- **Secret**: Kunci API dan token disimpan di environment variable / secret manager, tidak di VCS
- **Webhook**: Signature webhook divalidasi sebelum diproses
- **Circuit breaker**: Layanan eksternal yang sering error tidak memblokir alur utama

### Frontend (kkpusid & admin.kkpus.id)

- **Form validation**: Validasi di frontend dan backend (defense in depth)
- **UI state**: Loading, error, dan empty state ditangani dengan baik
- **Navigation**: Redirect setelah login/logout sesuai role
- **Output encoding**: Data dari server di-encode sebelum dirender untuk mencegah XSS
- **State management**: Tidak ada state sensitif (token, PII) disimpan di localStorage tanpa perlindungan

### Konfigurasi

- **Environment**: Semua variabel wajib memiliki nilai default aman atau error jelas jika hilang
- **Feature flags**: Fitur eksperimental di balik feature flag, tidak langsung exposed
- **CORS**: Origin yang diizinkan secara eksplisit, tidak `*` di produksi
- **Secrets**: Tidak ada kunci, password, atau token hardcode di source code

## Audit Output

Setiap temuan: lokasi (`file:line`), bukti, dampak, dan perbaikan yang disarankan. Severity: Critical / High / Medium / Low. Akhiri dengan tabel ringkasan per severity dan repo.

Contoh format temuan:

| Severity | Lokasi | Bukti | Dampak | Perbaikan |
|----------|--------|-------|--------|-----------|
| High | `api.kkpus.id/src/routes/order.ts:84` | Endpoint GET /order/:id tidak memeriksa kepemilikan order | User bisa melihat order user lain (IDOR) | Tambahkan cek `order.userId === req.user.id` |

## References

- [OWASP Top 10](https://owasp.org/www-project-top-ten/) — Web application security risks
- [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) — Application Security Verification Standard
- [PostgreSQL Documentation](https://www.postgresql.org/docs/) — Database constraints & transactions
- [JWT Best Practices](https://auth0.com/blog/secure-your-json-web-tequires-best-practices/) — Token security
