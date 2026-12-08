'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { clamp } = require('../public/clamp');

test('limits a number above max to max', () => {
  assert.strictEqual(clamp(12, 0, 10), 10);
  assert.strictEqual(clamp(11, 0, 10), 10);
});

test('limits a number below min to min', () => {
  assert.strictEqual(clamp(-3, 0, 10), 0);
  assert.strictEqual(clamp(-1, 0, 10), 0);
  assert.strictEqual(clamp(1, 5, 10), 5);
});

test('returns a number inside the range unchanged', () => {
  assert.strictEqual(clamp(4, 0, 10), 4);
});

test('includes the bounds in the range', () => {
  assert.strictEqual(clamp(0, 0, 10), 0);
  assert.strictEqual(clamp(10, 0, 10), 10);
});
