const test = require('node:test');
const assert = require('node:assert/strict');
const { getPendingVerificationState } = require('./examStatus.js');

test('detects pending verification redirect state', () => {
  const state = getPendingVerificationState('pending_verification');

  assert.equal(state.showPendingVerificationNotice, true);
  assert.match(state.title, /Pending verification/i);
  assert.match(state.description, /review/i);
});

test('does not show pending verification notice for unrelated status values', () => {
  const state = getPendingVerificationState('approved');

  assert.equal(state.showPendingVerificationNotice, false);
  assert.equal(state.title, '');
  assert.equal(state.description, '');
});
