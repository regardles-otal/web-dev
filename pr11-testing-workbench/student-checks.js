// Edit only this file. Each function receives an implementation of the
// expense API. Use node:assert/strict and independent expected values.
// A good check passes for correct behavior and throws for a real bug.

export function checkNormalizedExpense(api) {
  throw new Error('TODO: test that a title is trimmed and an amount becomes a number');
}

export function checkEmptyTitle(api) {
  throw new Error('TODO: test that a blank title is rejected');
}

export function checkInvalidAmount(api) {
  throw new Error('TODO: test that a zero amount is rejected');
}

export function checkNumericTotal(api) {
  throw new Error('TODO: test numeric addition, not string concatenation');
}

export function checkEmptyTotal(api) {
  throw new Error('TODO: test the total of an empty expense list');
}

export function checkCaseInsensitiveSearch(api) {
  throw new Error('TODO: test searching with different letter case');
}

export function checkBlankSearch(api) {
  throw new Error('TODO: test a whitespace-only search');
}

export function checkSearchPreservesSource(api) {
  throw new Error('TODO: test that searching does not reorder the source');
}
