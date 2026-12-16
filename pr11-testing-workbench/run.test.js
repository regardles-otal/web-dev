import test from 'node:test';
import * as api from './ledger.js';
import * as checks from './student-checks.js';

const scenarios = [
  ['Normalized expense', checks.checkNormalizedExpense],
  ['Empty title', checks.checkEmptyTitle],
  ['Invalid amount', checks.checkInvalidAmount],
  ['Numeric total', checks.checkNumericTotal],
  ['Empty total', checks.checkEmptyTotal],
  ['Case-insensitive search', checks.checkCaseInsensitiveSearch],
  ['Blank search', checks.checkBlankSearch],
  ['Source order', checks.checkSearchPreservesSource],
];

for (const [name, check] of scenarios) {
  test(name, () => check(api));
}
