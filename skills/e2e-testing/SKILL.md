---
name: e2e-testing
description: >-
  End-to-end development and testing for kkpus repos, combining Playwright E2E testing with CI/CD pipelines, PM2 runtime, database migrations, lint/test commands, and secret scanning. Use when running e2e tests, setting up testing pipelines, deploying, migrating DB, or debugging CI.
license: MIT
metadata:
  author: Agent Skills Contributors (merged)
  version: "1.1.0"
  playwrightVersion: "1.65+"
  nodeVersion: "22+"
  repoRoot: "D:/kkpus"
  lastUpdated: "December 2026"
---

# E2E Development & Testing — kkpus

## Repos and tooling

| Repo          | E2E runner   | Test command                            | Deploy |
| ------------- | ------------ | --------------------------------------- | ------ |
| `api.kkpus.id`| Jest (unit)  | `npm run test:ci`                       | PM2 (`ecosystem.config.cjs`) + GitHub Actions `deploy.yml` |
| `admin.kkpus.id`| Playwright | `npm run e2e`                           | Vite build + GitHub Actions `deploy.yml` |
| `kkpusid`     | Playwright   | `npm run e2e` / `e2e:mobile`            | Vite build + GitHub Actions `deploy.yml` |

## Commands

- API: `npm run lint`, `npm run test:ci`, `npm run db:migrate`, `npm run db:seed`.
- Admin: `npm run lint`, `npm run e2e`, `npm run e2e:headed`, `npm run e2e:html`.
- Public: `npm run lint`, `npm run test:ci`, `npm run e2e`, `npm run e2e:mobile`, `npm run format:check`.
- Secret scan: `gitleaks` (config `.gitleaks.toml` per repo).
- PM2: `pm2 start ecosystem.config.cjs`, `pm2 logs`, `pm2 restart app`.

## E2E workflow

1. Start the API (and any required DB) locally before running frontend e2e.
2. Run the narrowest e2e spec first (`--grep`); broaden only after pass.
3. Inspect `playwright-report` / `test-results` on failure.
4. Keep test data isolated; never hit production.

## DevOps workflow

- CI lives in `.github/workflows/deploy.yml` per repo; inspect before changing.
- Never push or trigger deploy without explicit user confirmation.
- Migrations: review `migrations/` diff; run `db:migrate` on staging first.
- Secrets: keep in `.env` (gitignored); rotate via `.env.production.example` template.
- PM2 memory limit 400M; restart on crash; max 10 restarts.
- Do not run full e2e suites mid-flight; run targeted specs.
- Do not commit secrets; `gitleaks` must pass.
- Do not modify workflow files without explicit request.

## Guardrails

- Do not run full e2e suites mid-flight; run targeted specs.
- Do not commit secrets; `gitleaks` must pass.
- Do not modify workflow files without explicit request.

## Stack Detection

**Before writing or reviewing E2E tests, detect the project stack:**

### Step 1 — Check for Playwright
```bash
# Look in package.json devDependencies:
# "@playwright/test" → Playwright is installed
# Check for playwright.config.js or playwright.config.ts
```
- If `@playwright/test` is present → **use Playwright patterns from this skill**
- If `cypress` is present → this skill does not apply

### Step 2 — Detect Frontend Framework
```bash
# Check package.json dependencies:
# "react" + "@inertiajs/react" → React + Inertia.js (SPA with server routing)
# "react" + "react-router" → React SPA
# "vue" → Vue.js
# "next" → Next.js
```
- **Why this matters:**
  - **React + Inertia.js**: Use `waitForURL` not `waitForLoadState('networkidle')` — Inertia uses `history.pushState`
  - **React controlled inputs**: `fill()` works for text and for native date/time inputs when given the ISO value (`2026-04-16`, `14:30`); a locale-formatted value is silently ignored
  - **SPA navigation**: Page doesn't do full reload — assertions must wait for content, not network idle

### Step 3 — Detect Auth Pattern
```bash
# Check for session-based (Laravel Sanctum) or token-based (JWT) auth
# Session: storageState saves cookies
# Token: may need to save tokens to localStorage
```
### Step 4 — Detect Rate Limiting
```bash
# Check routes for throttle middleware
# If present in dev, tests will hit 429 after ~5 login attempts
# Solution: production-only throttle or increase limits in test env
```

## Locator Strategies (CRITICAL)

- `loc-prefer-role-locators` - Use getByRole/getByLabel over CSS selectors
- `loc-strict-mode` - Handle strict mode violations with exact, scoping and filter() (not .first())

## Authentication (CRITICAL)

- `auth-storage-state` - Reuse login state via setup project pattern
  ```javascript
  // Setup project logs in once per role and saves playwright/.auth/<role>.json
  // (git-ignored); the config sets the default role's storageState
  // 2 logins for 90+ tests (not 90 logins)
  // In a test file that needs another role:
  test.use({ storageState: 'playwright/.auth/admin.json' });
  test('shows the approval queue', async ({ page }) => {
      await page.goto('/admin/orders');
      await expect(page.getByRole('heading', { name: 'Approval queue' })).toBeVisible();
  });
  ```

## Assertions (HIGH)

- `assert-web-first` - Use auto-retrying expect(locator) assertions
- `assert-aria-snapshot` - Assert region structure with toMatchAriaSnapshot()

## Forms & Inputs (HIGH)

- `form-react-date-inputs` - fill() date/time inputs with ISO values (YYYY-MM-DD, HH:mm)
- `form-custom-checkboxes` - Click the label of sr-only checkboxes; check() is blocked when covered

## Test Organization (MEDIUM)

- `org-mirror-routes` - Directory structure mirrors route groups

## Reliability (MEDIUM)

- `rel-no-wait-for-timeout` - Never use arbitrary waitForTimeout
- `rel-flaky-tooling` - --repeat-each, --last-failed, --only-changed, failOnFlakyTests

## Essential Patterns

### Locator Priority
```javascript
// Order as listed in the Playwright locators guide
// 1st: Role (best — mirrors accessibility)
page.getByRole('button', { name: 'Submit' })
page.getByRole('tab', { name: 'Network' })
page.getByRole('heading', { name: 'Dashboard' })

// 2nd: Text (for non-interactive content, use exact when ambiguous)
page.getByText('Welcome', { exact: true })

// 3rd: Label (the first choice for form fields)
page.getByLabel('Email')

// Then: placeholder, alt text, title
page.getByPlaceholder('Search orders')
page.getByAltText('Company logo')

// Fallback: test id (no usable role or text)
page.getByTestId('revenue-chart')

// Last resort: CSS / XPath
page.locator('button.submit-btn')
```

### Auth Setup Pattern
```javascript
// Setup project logs in once per role and saves playwright/.auth/<role>.json
// (git-ignored); the config sets the default role's storageState
// 2 logins for 90+ tests (not 90 logins)
```

### Date and Time Input Values
```javascript
// fill() native date/time inputs with the ISO value, whatever locale the browser shows
await page.getByLabel('Preferred date').fill('2026-04-16'); // YYYY-MM-DD
await page.getByLabel('Preferred time').fill('14:30');      // HH:mm, 24-hour
await expect(page.getByLabel('Preferred date')).toHaveValue('2026-04-16');
```

### Strict Mode Fix
```javascript
// Bad: matches "Verified" AND "Unverified"
page.getByRole('button', { name: 'Verified' })

// Good: exact match
page.getByRole('button', { name: 'Verified', exact: true })

// Bad: matches heading AND breadcrumb
page.getByText('Order Summary')

// Good: use role to disambiguate
page.getByRole('heading', { name: 'Order Summary' })

// Bad: .first() silently picks another row when the order changes
page.getByRole('button', { name: 'View' }).first()

// Good: filter the row, then act inside it
page.getByRole('row').filter({ hasText: 'INV-1002' }).getByRole('button', { name: 'View' })
```

### Parallelism Decision
```javascript
// Playwright default (fullyParallel: false): test FILES run in parallel across
// workers; tests inside one file run in order in the same worker

// fullyParallel: true — every test may run in parallel, including tests in one file
// Use this when: tests are independent, each test creates its own data

// workers: 1 — everything runs one at a time
// Use this when: tests share a seeded database with mutable state
// Without this, one test's checkout changes the stock count another test expects
```

## Configuration Template
```javascript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './tests',
    fullyParallel: false,              // the default; true if tests are independent
    workers: 1,                        // increase if no shared mutable state
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    failOnFlakyTests: !!process.env.CI, // a pass-on-retry fails the CI run
    reporter: [['html', { open: 'never' }], ['list']],
    use: {
        baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:8000',
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
        video: 'retain-on-failure',
    },
    projects: [
        { name: 'setup', testMatch: /.*\.setup\.js/ },
        {
            name: 'chrome',
            use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/customer.json' },
            dependencies: ['setup'],
        },
        {
            name: 'mobile',
            use: { ...devices['iPhone 14'], storageState: 'playwright/.auth/customer.json' },
            dependencies: ['setup'],
            testMatch: /responsive/,
        },
    ],
});
```

## References

- [Playwright Documentation](https://playwright.dev)
- [Best Practices](https://playwright.dev/docs/best-practices)
- [Locators Guide](https://playwright.dev/docs/locators)
- [Authentication Guide](https://playwright.dev/docs/auth)
- [Test Assertions](https://playwright.dev/docs/test-assertions)
- [Auto-waiting](https://playwright.dev/docs/actionability)
- [ARIA Snapshots](https://playwright.dev/docs/aria-snapshots)
- [Retries](https://playwright.dev/docs/test-retries)
- [Release Notes](https://playwright.dev/docs/release-notes)
- [Full Compiled Document](AGENTS.md)

For the complete guide with all rules expanded: `AGENTS.md`