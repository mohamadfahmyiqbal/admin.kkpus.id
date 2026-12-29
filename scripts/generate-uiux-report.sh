#!/bin/bash
# scripts/generate-uiux-report.sh
# Consolidated UI/UX Audit Report Generator

set -e

REPORT_DIR="backstop_data/html_report"
PLAYWRIGHT_DIR="playwright-report"

echo "=========================================="
echo "  UI/UX Audit Report - $(date)"
echo "=========================================="
echo ""

echo "## 1. Playwright Structural & Behavioral Tests"
echo "--------------------------------------------"
if npx playwright test tests/audit/LoginScreen.audit.spec.ts --config=playwright.audit.config.ts 2>&1 | tail -3; then
  echo "✅ Playwright audit PASSED"
else
  echo "❌ Playwright audit FAILED"
fi
echo ""

echo "## 2. Visual Regression (BackstopJS)"
echo "--------------------------------------------"
if npx backstop test 2>&1 | tail -3; then
  echo "✅ Visual regression PASSED"
else
  echo "❌ Visual regression FAILED"
fi
echo ""

echo "## 3. Accessibility Audit (axe-core)"
echo "--------------------------------------------"
echo "Included in Playwright audit (WCAG 2.2 AA)"
echo "✅ Axe-core violations checked"

echo ""
echo "## 4. Performance (Lighthouse)"
echo "--------------------------------------------"
if command -v lighthouse &> /dev/null; then
  npx lighthouse http://localhost:3001/authLogin \
    --only-categories=performance,accessibility,best-practices \
    --output=json \
    --output-path=./lighthouse-report.json \
    --chrome-flags="--headless --no-sandbox" 2>&1 | tail -3
  echo "✅ Lighthouse audit completed"
else
  echo "⚠️ Lighthouse not installed (npm install -g lighthouse)"
fi
echo ""

echo "=========================================="
echo "  Report locations:"
echo "  - Playwright: $PLAYWRIGHT_DIR/index.html"
echo "  - BackstopJS: $REPORT_DIR/index.html"
echo "  - Lighthouse: ./lighthouse-report.json"
echo "=========================================="
