'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { clamp } = require('../public/clamp');

test('limits a value above max to max', () => {
  assert.strictEqual(clamp(12, 0, 10), 10);
  assert.strictEqual(clamp(11, 0, 10), 10);
});

test('limits a value below min to min', () => {
  assert.strictEqual(clamp(-3, 0, 10), 0);
  assert.strictEqual(clamp(-1, 0, 10), 0);
  assert.strictEqual(clamp(2, 5, 10), 5);
});

test('returns a value inside the range unchanged', () => {
  assert.strictEqual(clamp(4, 0, 10), 4);
});

test('keeps the bounds themselves, bounds included', () => {
  assert.strictEqual(clamp(10, 0, 10), 10);
  assert.strictEqual(clamp(0, 0, 10), 0);
});

test('returns min, not max, for a value below a non-zero min', () => {
  assert.strictEqual(clamp(-3, 0, 10), 0);
  assert.strictEqual(clamp(2, 5, 10), 5);
});
