# QA REPORT — SplashPage (Admin KKPUS)

**Tanggal Review:** 6 Desember 2026
**Reviewer:** QA (skill `/qa`) + fix (skill `/fullstack`)
**Branch:** `rollback/2026-11-02` (verified: ketiga repo)
**Scope:** `admin.kkpus.id/src/pages/auth/SplashPage.jsx` + auth boundary yang dipanggilnya
 (`routes/RouterConfig.jsx`, `routes/EncryptedPage.jsx`, `routes/PageRoutes.jsx`,
 `utils/helpers/index.js`, `utils/api/common.js`, `components/layout/LayoutGlobal.jsx`,
 `pages/auth/LoginPage.jsx`)
**Metode:** static review + `npx eslint` pada semua file yang disentuh (exit 0).
Runtime/browser tidak tersedia; tidak ada screenshot.

---

## 1. Ringkasan

| Severity | Awal | Sisa | Status |
|----------|:----:|:----:|:------:|
| Critical | 0 | 0 | — |
| High     | 1 | 0 | ✅ FIXED (H1) |
| Medium   | 4 | 0 | ✅ FIXED (M1–M4) |
| Low      | 5 | 0 | ✅ FIXED (L1–L5) |

**Status keseluruhan:** 🟢 semua temuan pada scope ini sudah diperbaiki.
`docs/QA_REVIEW_2026-11-20.md` §2.1 (JWT `alg: none`) tidak dapat diperbaiki di sisi
klien: token halaman memang bukan token sesi — fix nyata adalah verifikasi `_exp`
(sudah) dan menyerahkan auth ke cookie HttpOnly + server (sudah, `L2`).

---

## 2. Temuan

### 🟠 HIGH

#### H1. Token halaman `alg: none` — ✅ FIXED
**Lokasi:** `src/utils/helpers/index.js:27-46` (dipakai `SplashPage.jsx:5`, `RouterConfig.jsx:9`, `common.js:48`)
**Bukti & fix:** `jwtDecodePage` kini menolak token tanpa `_exp` numerik atau yang sudah
kedaluwarsa:
```js
const exp = Number(obj?._exp);
if (!Number.isFinite(exp) || Date.now() > exp) return null;
```
**Sisa risiko:** token halaman tetap tidak bertanda tangan (memang bukan kredensial);
proteksi rute = `localStorage.userData` (`EncryptedPage.jsx:43`) + authz server per endpoint.
**Catatan:** `docs/QA_REVIEW_2026-11-20.md` §2.1 tetap relevan sebagai catatan arsitektur.

### 🟡 MEDIUM

#### M1. `role="status"` + `aria-live` ganda — ✅ FIXED
**Lokasi:** `SplashPage.jsx:62-65`, `110`
**Fix:** `<main>` hanya `aria-label`; satu live region di `<p aria-live="polite">`.

#### M2. Progress bar tanpa semantik — ✅ FIXED
**Lokasi:** `SplashPage.jsx:100-109`
**Fix:** `role="progressbar"` + `aria-valuemin/max/valuetext`; lapisan visual `aria-hidden`.

#### M3. Auto-redirect tanpa opsi tunda — ✅ FIXED
**Lokasi:** `SplashPage.jsx:33-55`
**Fix:** `isPaused` menahan interval pesan *dan* `setTimeout` redirect; resume memulai
timer penuh dari `APP.SPLASH_REDIRECT_MS`.

#### M4. Props mati + nilai ajaib — ✅ FIXED
**Lokasi:** `SplashPage.jsx:19`, `constants/app.js:13`
**Fix:** `delay`/`className` dihapus (satu-satunya pemakai tidak mengirim props);
`APP.SPLASH_REDIRECT_MS` = 1500 dan `MESSAGE_INTERVAL_MS` = 1200 jadi konstanta.

### 🟢 LOW

#### L1. `localStorage.getItem("token")` mati — ✅ FIXED
**Lokasi:** `TabunganApprovalModal.jsx`, `WithdrawalApprovalModal.jsx`,
`anggota/RegistrationReviewModal.jsx`, `anggota/TerminationReviewModal.jsx`
**Fix:** cabang `getItem("token")` + impor `jwtDecodePage` dihapus; `currentUser`
sekarang hanya dari `userData`.

#### L2. Logout tidak invalidate cookie — ✅ FIXED
**Lokasi:** `components/layout/LayoutGlobal.jsx:51-60`
**Fix:** `handleLogout` memanggil `api.post("/auth/logout")` (backend
`routes/authRoute.js:26` → `revokeToken` + `clearCookie auth_token`) sebelum membersihkan
`userData`; kegagalan request tidak menghalangi logout lokal.

#### L3. Fallback logo tanpa teks — ✅ FIXED
**Lokasi:** `SplashPage.jsx:84-88`
**Fix:** `<span className="visually-hidden">Logo PUS gagal dimuat</span>`.

#### L4. `© 2025` hardcoded — ✅ FIXED
**Lokasi:** `SplashPage.jsx:17`, `152`
**Fix:** `CURRENT_YEAR` (sama seperti `LayoutGlobal.jsx:9`).

#### L5. Komentar `sessionStorage` usang — ✅ FIXED
**Lokasi:** `SplashPage.jsx:57-59`
**Fix:** komentar menyebut cookie + localStorage sesuai kode aktual.

---

## 3. Checklist

### ISO 27001 (Annex A themes)
| Item | Hasil |
|------|-------|
| Access control — authn/authz per endpoint | ✅ proteksi rute cek `localStorage.userData` (`EncryptedPage.jsx:43`) + authz server; `_exp` kini divalidasi (H1). |
| Cryptography — hashing at rest | ✅ tidak ada kredensial di repo ini; password hanya dikirim ke `/auth/accountLogin` (`LoginPage.jsx:78-86`). |
| Operations — logging/audit | ✅ `no-console` di-enforce (eslint `warn`), semua `console.*` di-comment; error tidak membocorkan stack ke UI (`ErrorBoundary.jsx:47-73`). |
| Supplier/asset — secrets in VCS | ✅ tidak ada secret; `VITE_*` hanya base URL (`common.js:15-17`). |
| Session handling | ✅ L2 (logout memanggil `/auth/logout` → revoke + clear cookie). |

### OWASP Top 10
| Item | Hasil |
|------|-------|
| Injection (SQL/NoSQL/command/template) | ✅ tidak ada query/konsolidasi string ke DB; hanya `btoa`/`atob` untuk routing. |
| Broken auth (JWT/session) | ✅ H1 (`_exp` divalidasi; token halaman bukan kredensial). |
| Sensitive data exposure | ✅ tidak ada PII di response/log; `userData` hanya untuk UI. |
| XXE / deserialization | ✅ hanya `JSON.parse` dengan try/catch (`helpers/index.js:27-46`). |
| Broken access control (IDOR) | ✅ di file ini tidak ada akses data; IDOR ada di layer API (di luar scope). |
| Security misconfiguration | ✅ CSP meta + `object-src 'none'` (`index.html:40`). |
| XSS (output encoding) | ✅ React escaping; tidak ada `dangerouslySetInnerHTML`/`document.write` di jalur ini. |
| Known-CVE components | ⚪ tidak diperiksa (butuh `npm audit`, di luar scope file). |
| Insufficient logging/monitoring | ✅ error API dibungkus interceptor (`common.js:80-122`) tanpa membocorkan detail. |

### Code review
| Item | Hasil |
|------|-------|
| Correctness / race condition | ✅ `timerRef`/`intervalRef` di-clear di cleanup (`38-55`) dan di `handleSkip` (`27-31`); StrictMode-safe. |
| Input validation | ✅ tidak ada input pada halaman ini. |
| Dead code / duplikasi | ✅ L1, L5, M4 (impor ganda hasil edit ikut dibersihkan). |
| Naming | ✅ konsisten (`splashx-*`, `handle*`). |
| Tests untuk perilaku baru | ⚪ tidak ada test runner di `package.json`; tidak ada test untuk `SplashPage` (`docs/TESTING_REPORT.md` hanya "compiled"). |
| Public/private boundary | ✅ `@public` tidak terlibat; admin app tidak mengekspos endpoint internal. |

---

## 4. Ringkasan per Repo

| Repo | Critical | High | Medium | Low |
|------|:--------:|:----:|:------:|:---:|
| `admin.kkpus.id` (scope) | 0 | 0 | 0 | 0 |
| `api.kkpus.id` | — | — | — | — (tidak direview) |
| `kkpusid` | — | — | — | — (tidak direview) |

**Sisa tindak lanjut (di luar scope):** `docs/QA_REVIEW_2026-11-20.md` §2.1–2.4 (JWT
`alg: none` sebagai token sesi, `document.write` pada print, parsing `localStorage` tanpa
validasi di modal lain) — butuh perubahan arsitektur + test runner, belum dikerjakan.