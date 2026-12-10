---
name: testing
description: >-
  Testing skill covering unit tests, integration tests, end-to-end tests, test coverage, test runner configuration, and test reliability. Use when writing or reviewing test suites, configuring test runners, improving test reliability, or verifying test coverage.
license: MIT
metadata:
  author: Agent Skills Contributors
  version: "1.0.0"
  repoRoot: "D:/kkpus"
  lastUpdated: "December 2026"
---

# Testing

## Purpose

Provides guidance for writing, maintaining, and improving test suites across all test types: unit tests, integration tests, end-to-end (E2E) tests, and performance tests. Covers test runner configuration, test reliability practices, test coverage strategies, and reliability improvements.

## When to Apply

- Writing new test suites or adding tests to existing ones
- Configuring test runners (Jest, Playwright, Cypress, etc.)
- Improving test reliability and reducing flakiness
- Measuring and improving test coverage
- Verifying test coverage meets project requirements
- Debugging failing tests or flaky behavior

## Test Types Covered

### Unit Tests
- Fast, isolated tests for individual functions/classes
- Mock dependencies, test pure logic
- Use Jest or similar frameworks

### Integration Tests
- Test interactions between components/modules
- Test APIs, services, database interactions
- Use test databases or mock services

### End-to-End (E2E) Tests
- Test complete user workflows in real browsers
- Use Playwright (primary), Cypress, or Selenium
- Verify UI behavior, form submissions, navigation

### Performance/Load Tests
- Test system behavior under load
- Use k6, Locust, or similar tools

## Key Practices

### Test Reliability
- **Avoid arbitrary timeouts**: Use Playwright's auto-waiting, `waitForSelector`, `waitForLoadState`
- **Use page object patterns** for complex UI flows
- **Isolate test data**: Use factories, fixtures, or test databases
- **Run tests in parallel** when independent (adjust workers based on shared state)
- **Use `--repeat-each` or `--only-changed`** for flaky tests
- **Never use `waitForTimeout`** unless absolutely necessary with justification

### Test Coverage
- **Unit test coverage**: Aim for 80%+ of critical business logic
- **E2E test coverage**: Aim for 70%+ of critical user journeys
- **Coverage tools**: Use Jest coverage, Playwright trace viewer, or Istanbul
- **Coverage thresholds**: Enforce minimum coverage in CI (e.g., 80% for unit, 60% for E2E)

### Test Runner Configuration
- **Jest**:
  - `testMatch` for file patterns
  - `coverageThreshold` for minimum coverage
  - `setupFilesAfterEnv` for global setup
- **Playwright**:
  - `testDir`, `use` config for browser contexts
  - `reporter` options for HTML, JSON, or JUnit XML
  - `retries` and `failOnFlakyTests` for reliability
- **Mocha/Chai**:
  - `mocha.opts` or `mocha.json` configuration
  - `setup` files for global hooks

### Test Organization
- **By feature**: Directory structure mirrors feature modules
- **By type**: `unit/`, `integration/`, `e2e/` directories
- **By priority**: Critical user flows in `e2e/critical/`
- **Test data**: Use factories or fixtures, avoid hardcoded values

### Reliability Practices
- **Auto-waiting**: Leverage Playwright's auto-waiting for element selectors
- **Explicit waits**: Use `await expect(locator).toBeVisible()` instead of `waitForTimeout`
- **Retry mechanisms**: Configure retries for flaky tests, but avoid masking real issues
- **Flaky test handling**: Use `--only-changed` to isolate flaky tests, fix root causes
- **Test isolation**: Ensure each test can run independently

### Test Data Management
- **Factories**: Create test data on-demand (e.g., user factories)
- **Fixtures**: Reuse setup/teardown logic
- **Test databases**: Use separate databases or in-memory databases (SQLite)
- **Clean state**: Reset state between tests (e.g., clear DB, reset mocks)

## Configuration Examples

### Jest Configuration (jest.config.js)
```javascript
module.exports = {
  testEnvironment: 'jsdom',
  testMatch: ['**/?(*.)+(spec|test).[jt]s?(x)'],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  setupFilesAfterEnv: ['<rootDir>/tests/setup.js'],
  collectCoverageFrom: ['src/**/*.js', '!src/**/*.d.ts'],
  transform: {
    '^.+\\.[tj]sx?$': 'babel-jest'
  }
}
```

### Playwright Configuration (playwright.config.js)
```javascript
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: process.env.CI ? 1 : 4,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  failOnFlakyTests: !!process.env.CI,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'setup',
      testMatch: /.*\\.setup\\.js/,
    },
    {
      name: 'chrome',
      use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/admin.json' },
      dependencies: ['setup'],
    },
    {
      name: 'mobile',
      use: { ...devices['iPhone 14'], storageState: 'playwright/.auth/admin.json' },
      dependencies: ['setup'],
      testMatch: /responsive/,
    },
  ],
});
```

## References

- [Jest Documentation](https://jestjs.io/docs)
- [Playwright Testing Guide](https://playwright.dev/docs/test-assertions)
- [Mocha Documentation](https://mochajs.org/)
- [Test Coverage Best Practices](https://www.coveralls.io/learn/coverage)
- [Flaky Test Mitigation](https://testim.io/blog/flaky-test-mitigation/)
- [Jest Coverage Thresholds](https://jestjs.io/docs/cli#--coveragethreshold)
- [Playwright Test Configuration](https://playwright.dev/docs/test-configuration)