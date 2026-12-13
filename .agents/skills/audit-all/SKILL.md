---
name: audit-all
description: Unified audit playbook for the kkpus project covering security, compliance, database, UI/UX, accessibility, performance, E2E, and DevOps. Use this single skill instead of loading multiple audit skills.
---

# Audit All — Unified Audit Playbook

Gunakan skill ini untuk audit menyeluruh project kkpus. Cukup panggil `skill://audit-all`; skill ini menggabungkan seluruh area audit.

## 1. Security Audit
- Periksa autentikasi (JWT/OAuth2/session/RBAC), token expiry, secure cookies.
- Validasi input (SQL injection, XSS, CSRF), rate limiting, secret handling.
- Cek endpoint sensitif, error message leakage, logging security event.
- Referensi: `security-audit`, `security-compliance-audit`, `auth-implementation-patterns`.

## 2. Compliance Audit
- Access control & least privilege, audit trail, data privacy.
- Verifikasi policy enforcement dan retention data.
- Referensi: `security-compliance-audit`.

## 3. Database Audit
- Query performance, index, RLS, connection pooling.
- Backup/restore, migration safety, permission review.
- Referensi: `awesome-database-audit`, `postgresql-best-practices`.

## 4. UI/UX Audit
- Hierarchy, consistency, empty/error/loading states, responsive.
- Form validation, feedback, navigation clarity.
- Referensi: `ui-ux-audit`, `ui-ux-pro-max`, `impeccable`.

## 5. Accessibility Audit
- WCAG, keyboard navigation, screen reader, contrast, focus.
- Referensi: `accessibility-audit`.

## 6. Performance Audit
- Bundle size, render performance, query cost, profiling.
- Referensi: `performance-engineering`, `visual-regression-testing`.

## 7. E2E / Regression Audit
- Critical flow coverage (login, approval, transaksi).
- Flaky test detection, test reliability.
- Referensi: `e2e-testing`, `e2e-playwright-testing`.

## 8. DevOps / Infra Audit
- Docker config, CI/CD pipeline, secret scanning.
- Observability, logging, monitoring, health checks.
- Referensi: `devops-cicd`, `docker-containerization`, `observability-monitoring`.

## 9. Code Review Audit
- Dead code, complexity, maintainability, naming, coupling.
- Referensi: `code-review-excellence`.

## Omp Built-in Skills (referensi tambahan)
- `auth-implementation-patterns`, `code-review-excellence`, `e2e-playwright-testing`
- `impeccable`, `postgresql-best-practices`, `ui-ux-pro-max`

## 10. Global Standards (OWASP + ISO 27001)
- OWASP Top 10: injection, XSS, CSRF, broken auth, sensitive data exposure.
- ISO 27001: access control, audit trail, data privacy, retention, least privilege.
- Referensi: `security-audit`, `security-compliance-audit`.

## Output Format
- Temuan dikelompokkan per area (Security, DB, UI/UX, A11y, Perf, E2E, DevOps).
- Setiap temuan: severity (Critical/High/Medium/Low), lokasi file, rekomendasi fix.
- Ringkasan akhir: total temuan per severity + prioritas perbaikan.
