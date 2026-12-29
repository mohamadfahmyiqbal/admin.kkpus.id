#!/usr/bin/env node
// Auto-review script for BackstopJS visual regression reports
// Runs in CommonJS mode (.cjs) to avoid ES module errors in this package
//
// Usage:
//   node scripts/backstop-auto-review.cjs
//   node scripts/backstop-auto-review.cjs <path-to-report.json>
//   node scripts/backstop-auto-review.cjs --latest
//
// Exit codes:
//   0 = all tests passed
//   1 = one or more tests failed

'use strict';

const fs = require('fs');
const path = require('path');

const REPORT_ROOT = path.resolve(__dirname, '..', 'backstop_data', 'bitmaps_test');
const THRESHOLD = 0.1; // BackstopJS default misMatchThreshold

function findLatestReportDir(root) {
  if (!fs.existsSync(root)) {
    return null;
  }
  const entries = fs
    .readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .filter((entry) => /^\d{8}-\d{6}$/.test(entry.name))
    .sort((a, b) => b.name.localeCompare(a.name));

  if (entries.length === 0) {
    return null;
  }
  return path.join(root, entries[0].name);
}

function loadReport(reportPath) {
  if (!fs.existsSync(reportPath)) {
    throw new Error('Report file not found: ' + reportPath);
  }
  const raw = fs.readFileSync(reportPath, 'utf8');
  return JSON.parse(raw);
}

function formatPct(value) {
  if (value === 'N/A' || value === null || value === undefined) {
    return 'N/A';
  }
  const n = Number(value);
  if (Number.isNaN(n)) {
    return 'N/A';
  }
  return n.toFixed(2) + '%';
}

function padRight(str, len) {
  str = String(str);
  return str.length >= len ? str : str + ' '.repeat(len - str.length);
}

function reviewReport(reportPath) {
  const data = loadReport(reportPath);
  const tests = data.tests || [];

  let passCount = 0;
  let failCount = 0;
  let worstMismatch = 0;
  let worstCase = null;

  const rows = [];

  tests.forEach((test) => {
    const pair = test.pair || {};
    const status = test.status || 'unknown';
    const label = pair.label || 'N/A';
    const viewport = pair.viewportLabel || 'N/A';
    const selector = pair.selector || 'N/A';
    const url = pair.url || 'N/A';
    const diff = pair.diff || {};
    const mismatch = diff.misMatchPercentage;
    const mismatchNum = Number(mismatch);
    const isPass = status === 'pass';

    if (isPass) {
      passCount++;
    } else {
      failCount++;
    }

    if (!Number.isNaN(mismatchNum) && mismatchNum > worstMismatch) {
      worstMismatch = mismatchNum;
      worstCase = { label, viewport, mismatch: mismatchNum };
    }

    rows.push({
      status,
      label,
      viewport,
      selector,
      mismatch: formatPct(mismatch),
      url,
    });
  });

  const total = tests.length;
  const allPass = failCount === 0;

  console.log('');
  console.log('==============================================================================');
  console.log('BACKSTOPJS AUTO-REVIEW');
  console.log('------------------------------------------------------------------------------');
  console.log('Report: ' + path.relative(process.cwd(), reportPath));
  console.log('Suite:  ' + (data.testSuite || 'N/A'));
  console.log('ID:     ' + (data.id || 'N/A'));
  console.log('Total:  ' + total + ' tests');
  console.log('Pass:   ' + passCount);
  console.log('Fail:   ' + failCount);
  if (worstCase) {
    console.log('Worst mismatch: ' + worstCase.mismatch.toFixed(2) + '% (' + worstCase.label + ' / ' + worstCase.viewport + ')');
  }
  console.log('Threshold:      ' + THRESHOLD.toFixed(2) + '%');
  console.log('==============================================================================');
  console.log('');

  // Per-test table
  console.log(' # | Status   | Scenario                                | Viewport  | Selector                  | Mismatch  | URL');
  console.log('---|----------|-----------------------------------------|-----------|---------------------------|-----------|--------------------------------------------------');
  rows.forEach((row, i) => {
    const statusBadge = row.status === 'pass' ? 'PASS' : 'FAIL';
    console.log(
      ' ' + String(i + 1).padStart(2) + ' | ' +
      padRight(statusBadge, 8) + ' | ' +
      padRight(row.label, 39) + ' | ' +
      padRight(row.viewport, 9) + ' | ' +
      padRight(row.selector, 25) + ' | ' +
      padRight(row.mismatch, 9) + ' | ' +
      row.url
    );
  });

  console.log('');
  if (allPass) {
    console.log('RESULT: ALL ' + total + ' TESTS PASSED — no visual regression detected.');
  } else {
    console.log('RESULT: ' + failCount + ' OF ' + total + ' TESTS FAILED — visual regression detected.');
  }
  console.log('==============================================================================');
  console.log('');

  return allPass ? 0 : 1;
}

function main() {
  const args = process.argv.slice(2);
  let reportPath = null;

  if (args.includes('--latest') || args.includes('-l')) {
    const latestDir = findLatestReportDir(REPORT_ROOT);
    if (!latestDir) {
      console.error('ERROR: No report directories found in ' + REPORT_ROOT);
      process.exit(1);
    }
    reportPath = path.join(latestDir, 'report.json');
  } else if (args.length > 0) {
    reportPath = path.resolve(args[0]);
  } else {
    // Default: latest
    const latestDir = findLatestReportDir(REPORT_ROOT);
    if (!latestDir) {
      console.error('ERROR: No report directories found in ' + REPORT_ROOT);
      process.exit(1);
    }
    reportPath = path.join(latestDir, 'report.json');
  }

  let exitCode;
  try {
    exitCode = reviewReport(reportPath);
  } catch (err) {
    console.error('ERROR: ' + err.message);
    process.exit(1);
  }

  process.exit(exitCode);
}

main();
