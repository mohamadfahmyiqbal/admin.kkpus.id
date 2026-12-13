# Fix Summary: Account notNull Violation

## Issue
`notNull Violation: Account.account_code cannot be null, notNull Violation: Account.account_name cannot be null`

Occurred when calling `POST /api/approvals/pendaftaran/approve/:entityId` for member registration approvals.

## Root Cause
The `Account` model requires `account_code` and `account_name` (both `allowNull: false`), but several `Account.findOrCreate` calls were missing these fields in their `defaults` object, causing PostgreSQL constraint violations when new Account records were created.

## Files Fixed

### 1. `D:/kkpus/api.kkpus.id/services/importLedgerSyncService.js`
- Added `account_code` and `account_name` to `Account.findOrCreate` at line 144 (for SW_POKOK/SW_WAJIB/SS_SUKARELA accounts)
- Added `account_code` and `account_name` to `Account.findOrCreate` at line 164 (for total SAVINGS account)

### 2. `D:/kkpus/api.kkpus.id/services/ledgerHelper.js`
- Already had the fix in place at lines 75 and 146 (no changes needed)

## Fix Pattern
When using `Account.findOrCreate`, always include required fields in `defaults`:
```javascript
const accountCode = String(accountType).padStart(4, '0');
const [account] = await Account.findOrCreate({
  where: { member_id: memberId, account_type: accountType },
  defaults: {
    account_code: accountCode,
    account_name: `${accountType} Account`,
    // ... other defaults
  },
  transaction: t,
});
```

## Tests
All related tests pass (22 tests across 5 test suites).