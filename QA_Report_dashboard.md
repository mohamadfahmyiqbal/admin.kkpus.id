# Laporan QA: `admin.kkpus.id/src/pages/dashboard/` (audit keamanan, branch rollback/2026-11-02)

Tanggal: 2026-12-02
Versi laporan: 1.0
Mode: read-only (tidak ada kode produksi yang diubah)
Scope: ISO 27001 Annex A + OWASP Top 10 + code review (dashboard pages).

## Ringkasan
- Keputusan: Dashboard admin aman secara umum. 0 Critical, 1 High (error handling silent), 3 Medium, 4 Low.
- Temuan: 0 open Critical, 1 High (silent catch), 3 Medium (race condition, XSS surface, missing validation), 4 Low (dead code, naming, a11y, perf).
- Rekomendasi: Perbaiki silent catch (#1), tambah error boundary, validasi input approval, dan sanitasi Swal HTML.

## Temuan

### P0 (Critical) — 0

Tidak ada temuan Critical.

### P1 (High) — 1

1. **Silent error handling — data gagal dimuat tanpa feedback.** `src/pages/dashboard/hooks/useDashboardData.jsx:54-58`. Catch block kosong (comment-only), tidak ada toast/error state. User melihat dashboard kosong tanpa tahu ada masalah jaringan/server. Impact: user tidak sadar data stale, bisa approve berdasarkan data lama. Fix: tampilkan toast.error atau set error state yang render banner "Gagal memuat data, coba refresh".

### P2 (Medium) — 3

2. **Race condition pada auto-refresh socket + fetchData.** `src/pages/dashboard/hooks/useDashboardData.jsx:61-97`. Socket event `APPROVAL_UPDATE`/`notifications:update`/`REGISTRATION_UPDATED`/`TRANSACTION_UPDATED` memanggil `fetchData()` tanpa debounce (hanya toast yang di-throttle 1500ms). Multiple events dalam window singkat memicu multiple `Promise.all` concurrent, bisa race: response lama menimpa response baru. Fix: debounce fetchData 300-500ms, atau abort previous request via AbortController.

3. **XSS surface via Swal `html` tanpa sanitasi.** `src/pages/dashboard/hooks/useDashboardModals.jsx:75-81,124-129,144,158-163,177`. `toast.info(<div>...{title}...{message}...</div>)` dan `Swal.fire` menggunakan JSX/HTML dari `payload?.title`/`payload?.message` (socket payload) tanpa DOMPurify. Jika attacker bisa inject ke socket event (mis. via compromised client atau MITM tanpa TLS), XSS terpicu. Fix: `DOMPurify.sanitize()` pada title/message sebelum render, atau gunakan `text` bukan `html`.

4. **Tidak ada validasi input approval sebelum API call.** `src/pages/dashboard/hooks/useDashboardModals.jsx:121-153,155-186`. `handleProcessRegistration`/`handleRejectRegistration` menerima `id, stepId, notes` langsung dari modal tanpa validasi (mis. `stepId` numeric, `notes` string max length). Jika modal di-bypass (devtools, race), payload malformed dikirim ke API. Fix: validasi `typeof id === 'number'`, `stepId` exists, `notes` string ≤ 500 chars sebelum fetch.

### P3 (Low) — 4

5. **Dead code — commented console.log.** `src/pages/dashboard/hooks/useDashboardData.jsx:55,67`. `/* console.error: ... */` dan `/* console.log: ... */` tidak dieksekusi, hanya noise. Fix: hapus komentar.

6. **Naming inconsistent — `useDashboardModals` return `setShowRegModal` tapi caller pakai `modalState.setShowRegModal`.** `src/pages/dashboard/components/DashboardApprovalModals.jsx:18-49`. Destructure 40+ field dari `modalState` object; verbose dan error-prone. Fix: pass `modalState` langsung ke sub-component atau pecah ke context.

7. **A11y — tab panel tidak punya `aria-labelledby`.** `src/pages/dashboard/components/DashboardApprovalQueue.jsx:75-158`. `Tab.Pane` punya `id` tapi `Tab.Content` tidak punya `aria-labelledby` yang menunjuk ke tab. Screen reader tidak announce tab mana yang aktif. Fix: tambah `aria-labelledby={`tab-${eventKey}`}` dan `id={`tab-${eventKey}`}` pada `Nav.Link`.

8. **Perf — `statsList` dan `categorizedData` di-recompute setiap render.** `src/pages/dashboard/hooks/useDashboardData.jsx:99-151`. `useMemo` dependency `dashboardData.stats` dan `pendingRegistrations` — tapi `dashboardData` object reference berubah setiap `setDashboardData` (bahkan jika data sama). Fix: shallow compare atau split state per field.

## Matriks ringkas

| Severity | Jumlah | Status |
|---|---|---|
| Critical (P0) | 0 | — |
| High (P1) | 1 | Open |
| Medium (P2) | 3 | Open |
| Low (P3) | 4 | Open |

## Checklist

### ISO 27001 (Annex A themes)
- [x] Access control: authn/authz via cookie HttpOnly + server-side RBAC (MidRole). Dashboard hanya UI.
- [x] Cryptography: TLS in transit (API via HTTPS). Tidak ada hashing di client.
- [ ] Operations: logging/audit trail — silent catch (#1) melanggar; error tidak di-log.
- [x] Supplier/asset: dependency pinning (package-lock.json). Secrets tidak di VCS.
- [ ] Operations: error handling without leakage — Swal menampilkan `err?.response?.data?.message` mentah (#3 XSS surface).

### OWASP Top 10
- [ ] Injection: Swal HTML tanpa sanitasi (#3).
- [x] Broken auth: JWT/session via HttpOnly cookie, server-side role check.
- [ ] Sensitive data exposure: socket payload di-render tanpa validasi (#3).
- [x] XXE: tidak ada XML parsing.
- [x] Broken access control: server-side `verifyApprovalChain` per entity.
- [x] Misconfig: CSP meta di index.html, PWA denylist auth routes.
- [ ] XSS: Swal `html` + socket payload (#3).
- [x] Deserialization: tidak ada.
- [ ] Known-CVE components: xlsx/vite backlog (lihat QA_Report_admin.md #7).
- [ ] Insufficient logging: silent catch (#1).

### Code review
- [ ] Correctness: race condition pada socket refresh (#2).
- [x] Error handling: try/catch/finally ada, tapi silent (#1).
- [ ] Race conditions: multiple socket events concurrent fetch (#2).
- [ ] Input validation: approval payload tidak divalidasi (#4).
- [ ] Dead code: commented console (#5).
- [x] Duplication: ApprovalTable reusable.
- [ ] Unclear naming: 40+ field destructure (#6).
- [ ] Missing tests: tidak ada unit test untuk useDashboardData/useDashboardModals.
- [x] Public/private boundary: dashboard hanya di @admin, tidak exposed ke @public.

## Catatan
- Dashboard menggunakan `react-toastify` untuk notifikasi, `framer-motion` untuk animasi, `phosphor-react` untuk ikon.
- Socket events: `APPROVAL_UPDATE`, `notifications:update`, `REGISTRATION_UPDATED`, `TRANSACTION_UPDATED`.
- Approval modals: 9 jenis (Registration, Termination, Withdrawal, JualBeli, Program, Tabungan, Investasi, Pendanaan, ManualPayment).
- Rekomendasi prioritas: fix #1 (silent catch) → #2 (race) → #3 (XSS) → #4 (validation).