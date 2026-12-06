# Engineering Backlog

**Project:** KKPUS Platform  
**Last reviewed:** 2026-12-06

## Status and priority definitions

| Status | Meaning |
| --- | --- |
| TODO | Defined, unstarted, and ready when dependencies are met. |
| IN_PROGRESS | Actively being implemented; one active owner. |
| REVIEW | Awaiting review or QA evidence. |
| BLOCKED | Cannot proceed; blocker and owner are recorded. |
| DONE | Implemented and verified; logs updated. |
| CANCELLED | Deliberately removed; reason recorded. |

| Priority | Meaning |
| --- | --- |
| P0 | Blocks security, data integrity, release, or core operation. |
| P1 | Required for committed scope. |
| P2 | Important but safely sequenced later. |
| P3 | Nice to have / future. |

## Active work

| ID | Title | Status | Priority | Owner | Dependencies | Acceptance evidence | Updated |
| --- | --- | --- | --- | --- | --- | --- | --- |
| TASK-000 | Project documentation initialization | DONE | P0 | Development Team | None | 21 files in project-docs/ | 2026-11-21 |
| TASK-001 | Define product requirements (PRD) | DONE | P1 | Development Team | TASK-000 | PRD approved | 2026-11-21 |
| TASK-002 | Define functional requirements (FSD) | DONE | P1 | Development Team | TASK-001 | FSD covers PRD-001..026 | 2026-11-21 |
| TASK-003 | Define technical specifications (TSD) | DONE | P1 | Development Team | TASK-002 | TSD covers all FSD modules | 2026-11-21 |
| TASK-004 | Define database schema / ERD | DONE | P1 | Development Team | TASK-003 | ERD covers all TSD modules | 2026-11-21 |
| TASK-005 | Define API specification | DONE | P1 | Development Team | TASK-004 | API spec covers all endpoints | 2026-11-21 |
| TASK-006 | Define UI/UX specification | DONE | P1 | Development Team | TASK-005 | UI/UX spec covers all screens & interaction states | 2026-11-22 |
| TASK-007 | Define Test Plan | DONE | P1 | Development Team | TASK-006 | Test plan covers test strategy, environments, and traceable test cases | 2026-11-22 |
| DEF-001 | Admin: dead reference `savingsService.approveWithdrawal`/`disburseWithdrawal` di DashboardApprovalModals.jsx (method tidak ada di USavings.js; fallback approvalService berfungsi — dead code, non-fungsional) | DONE | P2 | Development Team | None | Commit `acc8074` (admin, rollback/2026-11-02): 3 file +3/−17; eslint 0 error/0 warning & build ✓ | 2026-11-22 |
| TASK-009 | TEST P0 live (TEST-001..032, 035) + fix DEF-002..DEF-010 — eksekusi di produksi `api.kkpus.id` dengan data uji mandiri | DONE | P0 | Development Team | TASK-007 | 57/57 check PASS (api `4e7b8f4`); eslint 0 error; npm test 108/108; data uji 0 sisa; detail `08_TEST_PLAN.md` §4.1 & `10_DEV_LOG.md` | 2026-11-22 |
| DEF-002 | `account_lockouts`/`login_attempts` INSERT gagal senyap (model mismatch `identifier`/`locked_until` vs aktual `email_or_phone`/`lockout_end`) | DONE | P0 | Development Team | TASK-009 | api `cfddff5`: model + authLoggingService diselaraskan; live: lockout tercatat (TEST-004 PASS) | 2026-11-22 |
| DEF-003 | `forgot_password_sessions.otp_code` VARCHAR(6) vs bcrypt hash 60 char → semua request OTP 500 | DONE | P0 | Development Team | TASK-009 | api `cfddff5` + migrasi `20261122-widen-forgot-password-otp-code.js` executed di produksi (SequelizeMeta) | 2026-11-22 |
| DEF-004 | `processApproval` case-sensitive: `action:"APPROVE"` (huruf besar) dianggap REJECT → approval ditolak senyap | DONE | P1 | Development Team | TASK-009 | api `30f4be1`: normalisasi lowercase; 108/108 test | 2026-11-22 |
| DEF-005 | Manual payment: nominal bukti ≠ tagihan tetap diloloskan & bill ditandai LUNAS (underpay) | DONE | P1 | Development Team | TASK-009 | api `136eefc`: validasi nominal di submit + verify → 400 AMOUNT_MISMATCH | 2026-11-22 |
| DEF-006 | Arisan draw: `Math.random()` non-kriptografis + tanpa gate INSTALLMENTS_UNPAID + route tanpa role gate (BR-08.04) | DONE | P1 | Development Team | TASK-009 | api `136eefc`: `crypto.randomInt` + gate INSTALLMENTS_UNPAID + MidRole Pengawas/Ketua/Bendahara | 2026-11-22 |
| DEF-007 | nginx `Server: nginx/1.18.0 (Ubuntu)` — versi terekspos | DONE | P2 | Development Team | TASK-009 | VPS: `server_tokens off` + reload; live `Server: nginx` | 2026-11-22 |
| DEF-008 | processApproval: business error → 500; dobel approve bukan 409 | DONE | P2 | Development Team | TASK-009 | api `136eefc`: mapping 409/404/400; live: dobel approve → 409 | 2026-11-22 |
| DEF-010 | `GET /api/anggota/all` mengembalikan NIK/HP/email utuh ke semua peran (masking server-side belum ada) | DONE | P1 | Development Team | TASK-009 | api `4e7b8f4`: masking per peran; live: anggota ter-mask, pengurus utuh | 2026-11-22 |
| TASK-010 | TEST-035 sisa: gitleaks full-repo (3 repo) + triase & remediasi temuan secret | DONE | P0 | Development Team | TASK-009 | api 438 commit 0 leak; admin 214 commit 3 temuan (dev artifacts, P4); kkpusid 147 commit 56 temuan → triase: 1× P2 VAPID_PRIVATE_KEY di history (babe05b3) → keypair dirotasi & live terverifikasi; sisanya P3/P4 (dev cert CN=localhost, JWT sampel dev, build artifact) | 2026-11-22 |
| TASK-011 | TEST P1 batch 1: TEST-002 (OTP E2E), TEST-005 (assign role), TEST-006 (arsip/restore → hard delete), TEST-008 (laporan simpanan), TEST-010 (termination) | DONE | P1 | Development Team | TASK-010 | **29/29 check PASS** (live produksi, api `1f10683`); DEF-011 & DEF-012 fixed & terdeploy; data uji 0 sisa; detail `08_TEST_PLAN.md` §4.2 | 2026-11-22 |
| DEF-011 | `utils/passwordValidator.js` regex special-char rusak (`[.../[]]` — `[` tak-escape → butuh `<special>]`); `validatePassword` selalu invalid → reset password mustahil (400) | DONE | P1 | Development Team | TASK-011 | api `0a49c21`: escape `[`/`]`; live: TEST-002 reset → 200 | 2026-11-22 |
| DEF-012 | `updateRole` me-replace role yang sudah aktif secara senyap (200); spec minta 409 ROLE_ASSIGNED | DONE | P1 | Development Team | TASK-011 | api `9b80c63`: guard 409 ROLE_ASSIGNED; live: assign role duplikat → 409 | 2026-11-22 |
| TASK-012 | TEST P1 batch 2: TEST-014/015 (pembiayaan & jual-beli), TEST-017..026 (simpanan/penarikan/approval/billing), TEST-028..031 (audit, notifikasi, dsb.) | DONE | P1 | Development Team | TASK-011 | **34/34 check PASS** (live produksi, api `4596454`); DEF-013 & DEF-014 fixed & terdeploy; data uji 0 sisa; detail `08_TEST_PLAN.md` §4.3 | 2026-11-22 |
| DEF-013 | `POST /api/program/pinjaman/modal` tanpa role gate (siapa pun bisa input) & tanpa validasi nominal ≤ 0; spec UC-07.02 minta Bendahara-only + BR-07.02 nominal > 0 | DONE | P1 | Development Team | TASK-012 | api `4596454`: `MidRole(['Bendahara'])` + tolak jumlah ≤ 0; live: non-Bendahara → 403, nominal 0 → 400 | 2026-11-22 |
| DEF-014 | `getDashboard` cek `member_type === "REGULER"` exact; 76/110 anggota prod ber-`member_type="Anggota Reguler"` → dashboard kosong (dashboard_type undefined) | DONE | P1 | Development Team | TASK-012 | api `4596454`: normalisasi case-insensitive (`includes("reguler")`); live: "Anggota Reguler" → dashboard_type REGULER | 2026-11-22 |
| TASK-013 | TEST P2: TEST-016 (arisan draw), TEST-026, TEST-028, TEST-031, TEST-033/034/036 (manual/security) | DONE | P2 | Development Team | TASK-012 | **29/29 check PASS** (live produksi, api `aea42be`); DEF-015 fixed & terdeploy; data uji 0 sisa; detail `08_TEST_PLAN.md` §4.4 | 2026-11-22 |
| DEF-015 | `getRankings` & `getMyRanking` return 500 — Sequelize include `db.Member` tanpa `as:'member'` (association pakai alias `member`); ranking & my-ranking tak bisa diakses | DONE | P1 | Development Team | TASK-013 | api `aea42be`: tambah `as:'member'` di kedua controller; live: GET rankings → 200 | 2026-11-22 |
| DEF-016 | kkpusid `vite.config.js` manualChunks catch-all `return 'vendor'` memaksa html2pdf.js (~400kB) + moment + react-webcam ke initial preloaded vendor → initial JS 567kB gzip (LCP risk) | DONE | P1 | Development Team | TASK-013 | kkpusid `c4421f6`: split `vendor-print`/`vendor-moment`/`vendor-webcam` lazy; public initial 567→281 kB gzip (−50%); admin 125 kB gzip; **deployed via CI/CD (run `44989746570`)** | 2026-11-22 |
| TASK-014 | TEST-034 sisa: Lighthouse LCP < 2.5s + a11y ≥ 90 + deploy frontend fix DEF-016 | DONE | P2 | Development Team | TASK-013 | Bundle size (125/281 kB) + Lighthouse (kkpus.id LCP 0.7s/a11y 94; admin login LCP 0.9s/a11y 93) + deploy CI/CD ✅; detail `08_TEST_PLAN.md` §4.5. Sisa: dashboard admin authenticated Lighthouse (butuh inject token). **Catatan: kkpus.id Lighthouse diukur sebelum config error (DEF-017) — perlu ukur ulang** | 2026-11-22 |
| DEF-017 | kkpus.id frontend "Konfigurasi Error — VITE_API_ORIGIN belum diset", app tak mount (`hasRoot: false`) — `.env.production` di-untrack (02031dd) tapi env guard (65595fb) wajib VITE_API_ORIGIN, CI `npm run build` tanpa `VITE_*` | DONE | P1 | Development Team | TASK-015 | kkpusid `b2f53ad`: `deploy.yml` set VITE_API_BASE_URL/ORIGIN/SOCKET_URL saat build (pola admin); CI/CD run `44994767890` ✅; CDP verify app render | 2026-11-22 |
| TASK-015 | TEST-030 PWA offline: verifikasi banner + block transaksi offline + fix DEF-017 config error | DONE | P2 | Development Team | TASK-013 | CDP headless: offline banner ✅, `navigator.onLine=false` ✅, POST offline blocked ✅, app render ✅; fix config DEF-017 deployed; detail `08_TEST_PLAN.md` §4.6 | 2026-11-22 |
| DEF-018 | Keyboard a11y: `FileUploadField` (kkpusid) & `ApprovalPlaceholder` (admin) pakai `<div onClick>` tanpa `tabIndex`/`role`/`onKeyDown` → keyboard user tak bisa picu aksi | DONE | P2 | Development Team | TASK-016 | kkpusid `a930df8` + admin `227e0f9`: tambah `role=button`/`tabIndex=0`/Enter-Space handler/`aria-label`; CI/CD sukses (kkpusid run `44995946235`, admin run `44995946130`) | 2026-11-22 |
| TASK-016 | TEST-036 keyboard a11y: audit kode + fix DEF-018 | DONE | P2 | Development Team | TASK-013 | Audit kode: skip-link ✅, keyboard shortcuts ✅, dropdown Escape ✅, GlobalSearch arrow/enter/escape ✅, modal react-bootstrap (focus trap) ✅; DEF-018 fixed & deployed; detail `08_TEST_PLAN.md` §4.7. Sisa: walkthrough keyboard-only manual di browser | 2026-11-22 |
| DEF-019 | Web Push re-subscribe pasca rotasi VAPID (TASK-010): `pushHelper.subscribeUser` selalu return jika ada subscription; `NotificationPrompt` hanya subscribe saat grant pertama → subscription lama tidak di-recreate | DONE | P1 | Development Team | TASK-017 | kkpusid `4080ec6`: pushHelper fetch VAPID fresh + compare `push_vapid_used` di localStorage + re-subscribe bila berubah/legacy; layout NotificationPrompt rekonsiliasi tiap kunjungan authenticated (permission=granted); CI/CD run `44997108453` ✅ | 2026-11-22 |
| SEC-001 | react-router-dom 6.30.6 open-redirect (CVE-2025-68470 / GHSA-wrjc-x8rr-h8h6) di kkpusid + admin | DONE | P1 | Development Team | TASK-017 | Upgrade 6.30.6 → 7.18.6 (React 18+ compatible); build/lint/test pass + runtime verifikasi (CDP: kkpus.id landing render, admin login render); kkpusid `c10712c` run `44998517897`, admin `69ea165` run `44998533636` ✅. SSR-only advisory tak berlaku (SPA) | 2026-11-22 |
| SEC-002 | api `firebase-admin@13.10.0` unused direct dep + 18 transitive moderate vulns | DONE | P1 | Development Team | TASK-017 | `9679255`: hapus firebase-admin (0 reference di source, hapus 8 vuln); `npm audit fix` (non-force) rimraf/js-beautify/sequelize-cli → aman. Sisa 8 accepted-risk (uuid@8.3.2 `uuidv4()` tanpa buffer tak exploitable; exceljs/sequelize-cli fix butuh breaking downgrade; devDeps nodemon/glob/minimatch tak deployed). Tests 126/126, CI run `44999571982` ✅ | 2026-11-22 |
| TASK-017 | Follow-up keamanan: TEST-030 sisa + DEF-019 + react-router CVE + firebase-admin removal + vuln triage | DONE | P2 | Development Team | TASK-016 | Semua follow-up keamanan tuntas; detail `10_DEV_LOG.md` & `HANDOFF.md` | 2026-11-22 |
| SEC-003 | Purge history git kkpusid (VAPID_PRIVATE_KEY + dev cert) dari branch `rollback/2026-11-02` | DONE | P2 | Development Team | TASK-017 | `git filter-repo --refs rollback/2026-11-02 --invert-paths` hapus `.env` + `*.key`/`*.pem`/`*.crt` + scrub literal VAPID key; branch di-rewrite (`c10712c`→`94ec5ca`), force-push. Verifikasi remote: `.env`=0, VAPID literal=0, cert=0. Backup lokal `backup-rollback-pre-purge`. Branch lain (main/feat/cicd-setup) tak di-purge (per instruksi) | 2026-11-22 |
| QA-002 | Implementasi konfigurasi bisnis via admin UI (simpanan minimal, pendanaan min omset/target, produk pinjaman quick nominal/tenor, margin jualbeli, training passing grade/total module, landing hero) + konsumsi di public site | DONE | P1 | Development Team | QA-001 | 3 migration dijalankan di produksi; 3 repo committed & pushed rollback/2026-11-02; eslint 0 error; build ✅ (api N/A, admin 928ms, public 1.36s); commit api `ed886c4`, admin `0f69080`, kkpusid `6bc6325` | 2026-12-03 |
| DEF-020 | Dashboard approval modals: (1) `formatRupiah={(v)=>v}` identity prop → nominal raw, (2) withdrawal tanpa `onSuccess` → queue stale, (3) 8 inline `onHide` → React.memo churn, (4) `fetchData()` unguarded, (5) stale `selected*` on close, (6) `ApprovalCenter` tak mount modals → tombol inert, (7) `window.location.reload()` di 4 modal, (8) `isTreasurer={false}` hardcoded, (9) 9 modal tanpa `aria-label`, (10) `ApprovalTable` key fallback, (11) emoji `⚠️` sebagai icon | DONE | P1 | Development Team | None | admin `rollback/2026-11-02`: 17 file; eslint 0 error; `vite build` ✅ 135 precache; detail `10_DEV_LOG.md` 2026-12-06 | 2026-12-06 |
| QA-003 | Audit + fix SplashPage, LayoutGlobal, breadcrumb terpusat, dan MembersPage (UI/UX + a11y) | DONE | P1 | Development Team | DEF-020 | admin `rollback/2026-11-02`: 21 file; eslint 0 error; `vite build` ✅ 135 precache; CI/CD `47617596463` ✅; detail `10_DEV_LOG.md` 2026-12-06 | 2026-12-06 |
| SEC-005 | Gitleaks api.kkpus.id: kredensial DB literal di 2 skrip lokal | DONE | P0 | Development Team | None | api `rollback/2026-11-02`: `d202b6f` + `c85d139`; env var + `scripts/dbLocal.{c,m}js`; gitleaks 0 leak (worktree & 475 commit); CI/CD `47612104790` ✅ | 2026-12-06 |
| SEC-006 | `ws` DoS (GHSA-37g9-w4hg-h9qr, high) via `socket.io-adapter@2.5.8` | DONE | P1 | Development Team | SEC-005 | api `8e6a589`: pin `socket.io@4.8.4` + `socket.io-adapter@2.5.9` → `ws@8.23.1`; `npm audit --audit-level=high` 0 high; CI/CD ✅ | 2026-12-06 |
- **Goal:** Establish project-docs/ baseline from templates
- **Scope:** Copy 21 template markdown files, replace global placeholders (project name, version, owner, dates, stack)
- **Exclusions:** Content-specific specifications (PRD content, FSD modules, API endpoints, ERD entities)
- **Requirements:** 00_AI_AGENT_START_PROMPT.md, 14_GLOBAL_STANDARDS.md
- **Dependencies:** None
- **Acceptance criteria:**
  - [x] All 21 template files present in project-docs/
  - [x] Global placeholders (PROJECT NAME, VERSION, OWNER, DATE) replaced
- **Verification evidence:** `ls project-docs/*.md` → 21 files; `grep` for global placeholders → none found in headers
- **Blocker:** None
- **Completion date:** 2026-11-21

### TASK-001 — Define product requirements (PRD)

- **Status / priority:** DONE / P1
- **Goal:** Define product vision, users, requirements
- **Scope:** Fill 02_PRD.md with concrete requirements
- **Exclusions:** Technical implementation details
- **Requirements:** Project stakeholder input
- **Dependencies:** TASK-000
- **Acceptance criteria:**
  - [x] PRD contains problem statement, target users, 5 core journeys, 26 requirements with acceptance criteria
- **Verification evidence:** PRD review and approval
- **Blocker:** None

### QA-002 — Implementasi konfigurasi bisnis via admin UI

- **Status / priority:** DONE / P1
- **Goal:** Semua hardcoded business value menjadi konfigurasi yang dapat diubah lewat admin UI, dan public site mengonsumsi konfigurasi tersebut secara dinamis.
- **Scope:** 6 area konfigurasi di 3 repo (`api.kkpus.id`, `admin.kkpus.id`, `kkpusid`), branch `rollback/2026-11-02`.
- **Requirements:** PRD-013/015/016, API-036..039, UC-07.02, ISO 27001 A.8.15
- **Dependencies:** QA-001 (audit QA/UI-UX anggota, simpanan, jualBeli, pinjaman, arisan)
- **Acceptance criteria:**
  - [x] `bill_type.minimal_amount` + migration `20261202-add-minimal-amount-to-bill-type.js` — admin `SimpananConfigPage` + public `SukarelaScreen`/`PencairanSimpananScreen` konsumsi `/api/simpanan/config`
  - [x] Tabel `global_configs` + migration `20261203-create-global-configs.js` — seed `pendanaan.min_omset_tahunan`/`min_target_dana`, `training.passing_grade`/`total_modules` — admin `GlobalConfigPage` + public `FormPendanaanSyariah`/`Evaluasi`/`Ranking`
  - [x] `loan_products.quick_nominals`/`quick_tenors` + migration `20261203-add-quick-nominal-tenor-to-loan-products.js` — admin `LoanProductConfigPage` + public `NominalTenorSection` per-produk
  - [x] `FinancingTerm.persentase_anggota`/`persentase_reguler` — admin `JualBeliMarginConfigPage` + public `FormPengajuanJualBeli` konsumsi dari `/api/financial/options`
  - [x] Landing hero `/landing/content` — `HeroSection` prop-driven + `LandingPage` fetch (about sudah via `/landing/about`)
  - [x] 3 migration dijalankan di produksi (`koperasi`); 3 repo committed & pushed `rollback/2026-11-02`
  - [x] eslint 0 error pada semua file yang diubah; build public 1.36s / admin 928ms ✅
- **Verification evidence:** commit api `ed886c4` (19 file), admin `0f69080` (6 file), kkpusid `6bc6325` (12 file); migration verified `bill_type.minimal_amount`/`loan_products.quick_nominals`/`loan_products.quick_tenors`/`global_configs` EXISTS di produksi
- **Blocker:** None
- **Completion date:** 2026-12-03

### TASK-002 — Define functional requirements (FSD)

- **Status / priority:** DONE / P1
- **Goal:** Translate PRD-001..026 into functional modules, use cases, business rules, and state transitions
- **Scope:** Fill 03_FSD.md
- **Exclusions:** Technical/architecture decisions (TSD)
- **Requirements:** PRD-001..026
- **Dependencies:** TASK-001
- **Acceptance criteria:**
  - [x] Every PRD requirement traced to a functional item (use case/rule) with test reference
- **Verification evidence:** FSD traceability table (26 PRD items mapped to 19 modules, 28 use cases, 82 BRs, 11 state transition tables)
- **Blocker:** None
- **Completion date:** 2026-11-21

### TASK-003 — Define technical specifications (TSD)

- **Status / priority:** DONE / P1
- **Goal:** Define architecture, tech decisions, module boundaries, key flows, NFRs
- **Scope:** Fill 04_TSD.md
- **Exclusions:** Database schema (ERD), API contracts, UI specs
- **Requirements:** FSD modules F-01..F-19
- **Dependencies:** TASK-002
- **Acceptance criteria:**
  - [x] TSD covers all FSD modules with components, interfaces, NFRs
- **Verification evidence:** TSD review — 15 modules mapped, 6 tech stacks, 4 key flows, 22 NFR targets
- **Blocker:** None
- **Completion date:** 2026-11-21

### TASK-004 — Define database schema / ERD

- **Status / priority:** DONE / P1
- **Goal:** Define all database entities, relationships, indexes, and migration log
- **Scope:** Fill 05_ERD.md
- **Exclusions:** API contracts (06), UI specs (07)
- **Requirements:** TSD modules M-AUTH..M-FILES
- **Dependencies:** TASK-003
- **Acceptance criteria:**
  - [x] ERD covers all entities referenced in TSD module boundaries
  - [x] Migration log populated
- **Verification evidence:** ERD review — 53 entities documented across Core/Auth/Approval/Billing/Savings/Financing/Program/Content/Training domains
- **Blocker:** None
- **Completion date:** 2026-11-21

### TASK-005 — Define API specification

- **Status / priority:** DONE / P1
- **Goal:** Define external API contract (endpoints, auth, errors) per module
- **Scope:** Fill 06_API_SPEC.md
- **Exclusions:** Database migration execution, UI implementation
- **Requirements:** ERD entities + FSD use cases
- **Dependencies:** TASK-004
- **Acceptance criteria:**
  - [x] API spec covers all 18 endpoint groups from TSD
- **Verification evidence:** 06_API_SPEC.md — 50 endpoints across 15 TSD modules (M-AUTH..M-FILES), traceability matrix covering all 19 FSD modules and 26 PRD requirements
- **Blocker:** None
- **Completion date:** 2026-11-21

### TASK-006 — Define UI/UX specification

- **Status / priority:** DONE / P1
- **Goal:** Define screen specifications, navigation, role access, design system, and interaction states per module
- **Scope:** Fill 07_UI_UX_SPEC.md
- **Exclusions:** Wireframes/mockups, design assets, frontend implementation
- **Requirements:** FSD modules F-01..F-19, API endpoints API-001..API-050
- **Dependencies:** TASK-005
- **Acceptance criteria:**
  - [x] UI/UX spec defines screen specifications per FSD module
  - [x] Navigation & role access matrix complete
  - [x] Interaction states (loading, empty, error, success) defined
- **Verification evidence:** 07_UI_UX_SPEC.md — 24 screen specs (SCR-001..024) mencakup 19 modul FSD, 26 PRD requirement, 50 API endpoint; matrix peran × layar; design token admin vs public; 6 catatan lintas-repo (UI-NOTE-1..6)
- **Blocker:** None
- **Completion date:** 2026-11-22

### TASK-007 — Define Test Plan

- **Status / priority:** DONE / P1
- **Goal:** Define quality goals, environments, test strategy, and traceable test cases per requirement
- **Scope:** Fill 08_TEST_PLAN.md
- **Exclusions:** Test implementation/automation code, CI/CD configuration
- **Requirements:** PRD-001..026, FSD modules, API-001..API-050, SCR-001..SCR-024
- **Dependencies:** TASK-006
- **Acceptance criteria:**
  - [x] Test plan defines quality goals, environments, and test data policy
  - [x] Test strategy per layer with tools (unit/integration/e2e/security/performance)
  - [x] Test cases traceable to PRD/API/screen IDs with expected results and priority
- **Verification evidence:** 08_TEST_PLAN.md — 36 test case (TEST-001..TEST-036): 12 P0 / 17 P1 / 7 P2; mencakup 26/26 PRD, 50/50 API endpoint, 24/24 screen; 3 environment (local/staging/production) dengan kebijakan data sintetis; 6 quality risk (R-01..R-06); traceability 3 arah (PRD↔TEST, API↔TEST, SCR↔TEST)
- **Blocker:** None
- **Completion date:** 2026-11-22

Move closed task details here; preserve task ID, outcome, verification reference, and cancellation reason where applicable.

## Newly discovered work

| Candidate ID | Discovery | Suggested priority | Source | Needs triage by |
| --- | --- | --- | --- | --- |
| NEW-001 | ~~Rewrite detail §3 `06_API_SPEC.md` menjadi inventaris aktual~~ **DONE 2026-11-22 (TASK-008)** — §3 = kontrak aktual per modul, API-001..050 dipetakan ke route aktual, API-051..054 baru (regions); ideal v1 diarsipkan §3.1 | P2 | BLK-003 / REC-1 | Development Team |
| NEW-002 | ~~Konsolidasi modul ganda: simpanan (`/api/simpanan` + `/api/savings`) & pembiayaan (`/api/financing` + `/api/financial` + `/api/jualbeli`)~~ **RESOLVED 2026-11-22 (triase)** — bukan duplikat: `/api/financial` = alias tipis (reuse controller `/api/financing`), `/api/savings` = tabungan target, `/api/simpanan` = simpanan pokok. Domain berbeda, konsolidasi tidak sepadan risiko | P2 | BLK-003 / REC-5 | Development Team |
