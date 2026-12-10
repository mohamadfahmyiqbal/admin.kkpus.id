---
name: security-reviewer
description: >-
  Security reviewer skill for identifying vulnerabilities, conducting security audits, and recommending fixes. Covers authentication security (JWT, token storage, CSRF), input validation, XSS prevention, and common web security issues. Use when auditing application security, reviewing authentication flows, or identifying security vulnerabilities in code.
license: MIT
metadata:
  author: Agent Skills Contributors
  version: "1.0.0"
  repoRoot: "D:/kkpus"
  lastUpdated: "December 2026"
---

# Security Reviewer

## Purpose

Identify security vulnerabilities, conduct security audits, and recommend fixes. Covers authentication security, input validation, XSS prevention, and common web security issues.

## When to Apply

- Auditing application security
- Reviewing authentication flows (JWT, session-based auth)
- Identifying XSS, CSRF, injection vulnerabilities
- Checking token storage and transmission security
- Reviewing CSP and other security headers

## Key Areas

### Authentication & Token Security
- **JWT signature validation**: Ensure tokens have proper cryptographic signatures
- **Token storage**: Prefer HttpOnly cookies over localStorage to prevent XSS theft
- **CSRF protection**: Implement CSRF tokens and SameSite cookie attributes
- **Token expiration**: Ensure tokens have short lifetimes and refresh mechanisms
- **Token rotation**: Implement token rotation for sensitive operations

### Input Validation & Sanitization
- **XSS prevention**: Use DOMPurify or equivalent for HTML sanitization
- **SQL injection**: Use parameterized queries, avoid string concatenation in queries
- **Command injection**: Sanitize all user input before passing to shell commands
- **File upload validation**: Validate file types, sizes, and content
- **CSRF protection**: Validate CSRF tokens on state-changing requests

### Security Headers
- **Content Security Policy**: Implement proper CSP headers with appropriate directives
- **HTTP Strict Transport Security**: HSTS with proper max-age and includeSubDomains
- **X-Frame-Options**: Prevent clickjacking attacks
- **X-Content-Type-Options**: Prevent MIME type sniffing
- **Referrer-Policy**: Control referrer information sent in HTTP requests

### Authentication Flows
- **OAuth2**: Verify proper token handling and scopes
- **Session management**: Ensure secure session handling and expiration
- **Multi-factor authentication**: Implement and verify MFA flows
- **Password storage**: Ensure secure hashing (bcrypt, Argon2) and salting

## References

- [OWASP Top 10](https://owasp.org/www-project-top-ten/) — Web application security
- [Playwright Authentication Guide](https://playwright.dev/docs/auth) — Test authentication patterns
- [DOMPurify Documentation](https://github.com/cure53/DOMPurify) — HTML sanitization
- [CSP Best Practices](https://developer.mozilla.org/en-US/docs/Web/HTTP/CSP)