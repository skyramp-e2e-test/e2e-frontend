'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { clamp } = require('../public/clamp');

test('a number above max is limited to max', () => {
  assert.strictEqual(clamp(12, 0, 10), 10);
  assert.strictEqual(clamp(11, 0, 10), 10);
});

test('a number below min is limited to min', () => {
  assert.strictEqual(clamp(-3, 0, 10), 0);
  assert.strictEqual(clamp(-1, 0, 10), 0);
  assert.strictEqual(clamp(2, 5, 9), 5);
});

test('a number inside the range is returned unchanged', () => {
  assert.strictEqual(clamp(4, 0, 10), 4);
});

test('the bounds themselves are inside the range and returned unchanged', () => {
  assert.strictEqual(clamp(0, 0, 10), 0);
  assert.strictEqual(clamp(10, 0, 10), 10);
  assert.strictEqual(clamp(5, 5, 9), 5);
  assert.strictEqual(clamp(9, 5, 9), 9);
});
