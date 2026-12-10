---
name: qa-ux-review
description: >-
  Comprehensive QA and UX review skill merging qa-review (security audits, code quality, testing, UI/UX audits, code review) with qa-senior-uiux-designer (UI/UX scanning, design system compliance, accessibility auditing, portal discovery) and code-review-excellence (systematic code review practices). Use when performing security audits, code quality reviews, testing verification, UI/UX audits, and systematic code review.
license: MIT
metadata:
  author: Agent Skills Contributors (merged)
  version: "1.1.0"
  repoRoot: "D:/kkpus"
  lastUpdated: "December 2026"
---

# QA & UX Review — Unified Skill

## Purpose

This is a comprehensive QA and UX review skill, merging three previously overlapping definitions:

- **qa-review** — Security audits, code quality assessments, testing verification, UI/UX audits, code review, dependency management
- **qa-senior-uiux-designer** — UI/UX scanning, design system compliance, accessibility auditing, portal discovery
- **code-review-excellence** — Systematic code review practices, structured feedback, quality gate enforcement

Use this skill when performing security audits, code quality reviews, testing verification, UI/UX audits, and systematic code review. Covers keamanan (security), kualitas kode (code quality), testing, UI/UX audits, dependensi (dependencies), and dokumentasi (documentation).

## Audit Categories

### 1. Security (Keamanan)

#### Critical Findings
- **JWT tanpa Signature** (`alg: none`): Tokens can be forged, no integrity verification, risk of privilege escalation
  - Location: `src/utils/helpers/index.js` - JWT created with `alg: "none"`
  - Fix: Implement JWT with signature (HS256/RS256), verify signature on backend for every request
  - Use safe library (jsonwebtoken, jose)
- **Token penyimpanan di localStorage**: Vulnerable to XSS, tokens can be stolen via malicious script, no built-in CSRF protection
  - Fix: Move tokens to HttpOnly cookies, implement CSRF token, add CSP headers
- **Parsing JSON tanpa validasi dari localStorage**: App can crash if manipulated, no fallback error handling, potential injection
  - Fix: Wrap with try-catch, validate structure before use, use schema validation (zod, yup)
- **document.write() pada Print Function**: Can open XSS if user input present, stops parsing if called async, deprecated practice
  - Fix: Use DOM manipulation (createElement, appendChild), sanitize all content before render, use print-safe library
- **Hardcoded API Base URL**: URL exposed in client bundle, no environment isolation
  - Fix: Use environment variables with validation, add `.env.example` with placeholders, validate URL at runtime
- **Socket.IO tanpa Validasi Token**: Token not validated before sending, socket can connect with expired/false token
  - Fix: Validate token before init socket, handle socket authentication on backend, add reconnection logic with token refresh
- **Sanitasi String Tidak Lengkap**: Regex can be bypassed with encoding, doesn't handle all XSS vectors, no attribute injection sanitization
  - Fix: Use DOMPurify for HTML sanitization, add context-specific output encoding, implement CSP

#### High Findings
- **Console Log Production (Commented Out)**: Potential leak of sensitive data if uncommented, no centralized logging framework
  - Fix: Use logging library with level control, disable debug log in production, never log PII or tokens
- **Tidak Ada Rate Limiting di Client**: Client only handles 429, doesn't prevent, API can be spammed
  - Fix: Implement client-side throttling, debounce user actions triggering API, add retry logic with exponential backoff

#### Medium Findings
- **Dependency Hilang (decimal.js)**: Build fails in production, money functions don't work, floating point drift can cause financial errors
  - Fix: `npm install decimal.js@^10.6.0`, verify build succeeds, add test for money functions
- **ESLint Dependencies Hilang**: `npm run lint` cannot run, no automated code quality check, inconsistency in code style
  - Fix: Install ESLint dependencies, migrate to ESLint flat config (v10+), add pre-commit hook
- **Tidak Ada Error Boundary di Level App**: Error in component can crash entire app, no fallback UI, poor user experience
  - Fix: Wrap RouterProvider with ErrorBoundary, add error reporting (Sentry, LogRocket), implement graceful degradation
- **Magic Numbers dan Hardcoded Values**: Multiple files with unexplained numeric values
  - Fix: Define constants in `src/constants/`, use design tokens for UI values
- **Tidak Ada Rate Limiting Server**: (implied from client findings)
  - Fix: Implement rate limiting at API layer

### 2. Testing (Testing)

#### Critical Findings
- **2 E2E test issues**: Tests failing or not covering critical paths
  - Fix: Review test coverage, add missing test cases for critical user flows

#### High Findings
- **Missing Error Boundary**: Same as above — errors can crash the app
- **Magic Numbers**: Same as above

#### Medium Findings
- **Missing ESLint**: Same as above

### 3. UI/UX Audit (UI/UX Audit)

See the `ui-ux-design` skill for comprehensive UI/UX scanning guidelines, accessibility compliance (WCAG 2.2 AA), design system verification, and interaction quality checks.

### 4. Code Review (Code Review)

See the `code-review-excellence` skill for systematic code review practices, including:

#### Code Review Process
- **Structured feedback**: Clear, actionable comments with rationale
- **Quality gates**: Automated checks for common issues before merge
- **RBAC enforcement**: Reviewers assigned based on expertise and permissions
- **Change documentation**: Clear description of what changed and why
- **Regression testing**: Ensure existing functionality is not broken

#### Review Checklist
- Code correctness and logic flow
- Error handling and edge cases
- Performance implications
- Security considerations
- Test coverage impact
- Code style and formatting compliance
- Documentation updates

## Audit Workflow

### Step 1: Security Scan
1. Run automated security checks (JWT validation, XSS prevention, CSP)
2. Review sensitive data handling (tokens, passwords, PII)
3. Check authentication flows for vulnerabilities

### Step 2: Code Quality Review
1. Run linting and type checking
2. Review code against established patterns and conventions
3. Verify error handling and edge cases
4. Check dependency versions and security advisories

### Step 3: Testing Verification
1. Run existing test suite
2. Identify gaps in test coverage
3. Verify critical user flows are tested
4. Check flaky tests and reliability

### Step 4: UI/UX Review
1. Run UI/UX scan using `ui-ux-design` skill guidelines
2. Verify WCAG 2.2 AA compliance
3. Check design system consistency
4. Review interaction quality and accessibility

### Step 5: Documentation & Reporting
1. Compile findings by category (critical, high, medium)
2. Provide actionable recommendations for each
3. Prioritize fixes based on impact and effort
4. Generate report for team review

## References

- [OWASP Top 10](https://owasp.org/www-project-top-ten/) — Web application security
- [WCAG 2.2 Quick Reference](https://www.w3.org/WAI/WCAG22/quickref/) — Accessibility guidelines
- [Playwright Testing Guide](https://playwright.dev/docs/test-assertions) — E2E testing
- [Code review best practices](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/reviewing-changes-in-your-pull-request) — Systematic review
- [QA Review Report — Admin KKPUS](admin.kkpus.id/docs/QA_REVIEW_2026-11-20.md) — Reference audit report