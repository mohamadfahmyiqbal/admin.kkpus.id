---
name: fullstack-standards
description: Unified fullstack skill for kkpus (React + Node/Express + Sequelize + PostgreSQL) with global standards (OWASP, ISO 27001, accessibility, performance). Use this single skill instead of loading multiple fullstack/security skills.
---

# Fullstack Standards — Unified Playbook

Gunakan skill ini untuk pekerjaan fullstack kkpus: frontend React, backend Node/Express, ORM Sequelize, database PostgreSQL, plus standar global.

## 1. Frontend (React)
- Best practices React (render, state, hooks, performance).
- Component design, accessibility, responsive.
- Referensi: `vercel-react-best-practices`, `generic-react-design-system`, `ui-ux-pro-max`, `ui-ux-design`, `impeccable`. `ui-ux-design` menggabungkan `impeccable` dan `ui-ux-pro-max` dan mencakup checklist WCAG lengkap; gunakan untuk review UI/UX dan standar visual.

## 2. Backend (Node.js / Express)
- Struktur Express, middleware, validation, error handling.
- Security (helmet, rate limit, CORS), logging.
- Referensi: `nodejs-express-server`, `fullstack-guardian`, `agent-fullstack-developer`.

## 3. Data Layer (Sequelize + PostgreSQL)
- Model, migration, association, query optimization.
- RLS, index, pooling, backup.
- Referensi: `sequelize`, `postgresql-best-practices`, `awesome-database-audit`.

## 4. Authentication & Authorization
- JWT/OAuth2/session, RBAC, secure cookies, token expiry.
- Referensi: `auth-implementation-patterns`.

## 5. Security Standards (OWASP)
- Top 10: injection, XSS, CSRF, broken auth, sensitive data exposure.
- Input validation, output encoding, secret management.
- Referensi: `security-audit`, `security-compliance-audit`.

## 6. Compliance Standards (ISO 27001)
- Access control, audit trail, data privacy, retention.
- Least privilege, logging & monitoring.
- Referensi: `security-compliance-audit`.

## 7. Accessibility (WCAG)
- Keyboard, screen reader, contrast, focus, ARIA.
- Referensi: `accessibility-audit`, `ui-ux-audit`, `ui-ux-design`. Gunakan `ui-ux-design` untuk standar dan checklist aksesibilitas; `accessibility-audit` / `ui-ux-audit` untuk eksekusi audit.

## 8. Performance
- Bundle size, render performance, query cost, profiling.
- Referensi: `performance-engineering`, `visual-regression-testing`.

## 9. DevOps / Infra
- Docker, CI/CD, secret scanning, observability.
- Referensi: `devops-cicd`, `docker-containerization`, `observability-monitoring`.

## 10. Testing
- Unit, integration, E2E (Playwright), regression.
- Referensi: `e2e-testing`, `e2e-playwright-testing`.

## Output Format
- Rekomendasi per area (Frontend, Backend, Data, Security, Compliance, A11y, Perf, DevOps, Testing).
- Setiap item: prioritas (Critical/High/Medium/Low), file/lokasi, tindakan.
- Ringkasan: risiko utama + prioritas perbaikan.
