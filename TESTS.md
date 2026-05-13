# Automated Tests

All tests are written using **Vitest** (v4.1.6) and can be run with a single command:

```bash
npm test
```

This executes `vitest run` which runs all `*.test.js` files in the `src/` directory.

---

## Test Files

### 1. `src/auditEngine.test.js` — Audit Engine (8 tests)

| # | Test Name | What It Covers |
|---|-----------|----------------|
| 1 | `should recommend downgrading Cursor Business to Pro for small teams` | Verifies `runAudit()` produces a saving finding of exactly $60/mo `(40-20)*3` when Cursor Business is selected with 3 seats. Checks `totalMonthlySavings > 0`, `totalCurrentSpend === 120`, and `totalAnnualSavings === monthly * 12`. |
| 2 | `should return zero savings when no tools are enabled` | Passes an empty `tools: {}` object and asserts all totals are 0 and `results` is empty. Guards against divide-by-zero or null reference errors. |
| 3 | `should skip tools that are not enabled` | Passes one enabled tool (ChatGPT) and one disabled tool (Cursor `enabled: false`). Asserts the disabled tool has no entry in `results` and `totalCurrentSpend` only reflects the enabled tool. |
| 4 | `should detect overlap when multiple coding tools are enabled` | Enables both Cursor Pro and GitHub Copilot Business with 5 seats each. Asserts `results['_overlap']` exists with a `saving` type finding containing "paying for". |
| 5 | `should suggest downgrading ChatGPT Pro to Plus for solo users` | Enables ChatGPT Pro ($200/mo, 1 seat). Asserts a `question` finding with `monthlySaving === 150`. |
| 6 | `should have valid plans with numeric prices for every tool` | Iterates over the `TOOLS` constant and asserts every tool has `name`, `icon`, and every plan has a numeric `price` and a `label`. Guards against data corruption. |
| 7 | `should contain at least 4 use cases with value and label` | Validates the `USE_CASES` array has ≥4 entries, each with `value` and `label` properties. |
| 8 | `should return all expected metadata fields` | Runs an audit and checks the output shape: `results`, `totalCurrentSpend`, `totalMonthlySavings`, `totalAnnualSavings`, `teamSize`, `useCase`, `isOptimal`, `isHighSavings`, `generatedAt` (ISO string). |

---

### 2. `src/aiSummary.test.js` — AI Summary Fallback (3 tests)

These tests verify the deterministic fallback path (no API key needed).

| # | Test Name | What It Covers |
|---|-----------|----------------|
| 1 | `should return an optimal summary when savings are low` | Passes `isOptimal: true` audit data. Asserts the returned string contains "efficiently" and is >20 characters. |
| 2 | `should return a high-savings summary when savings are significant` | Passes `isHighSavings: true` with $600/mo savings. Asserts the summary contains "$600" and "$7200" (annual). |
| 3 | `should return a moderate summary for mid-range savings` | Passes `isOptimal: false, isHighSavings: false` with $30/mo savings. Asserts the summary contains "$30" and "$360". |

---

### 3. `src/utils.test.js` — Utility Functions (5 tests)

| # | Test Name | What It Covers |
|---|-----------|----------------|
| 1 | `should return a non-empty string` | Asserts `generateShareId()` returns a string of length > 0. |
| 2 | `should generate unique IDs on successive calls` | Generates 50 IDs, puts them in a Set, asserts the Set size is 50 (all unique). |
| 3 | `should format a number as USD currency` | Asserts `fmt(1234)` returns `"$1,234"`. |
| 4 | `should format zero correctly` | Asserts `fmt(0)` returns `"$0"`. |
| 5 | `should format large numbers with commas` | Asserts `fmt(100000)` contains `"100,000"`. |

---

## Latest Test Run

```
 ✓ src/aiSummary.test.js (3 tests) 150ms
 ✓ src/auditEngine.test.js (8 tests) 76ms
 ✓ src/utils.test.js (5 tests) 88ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
```
