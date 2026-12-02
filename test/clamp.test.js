'use strict';

const test = require('node:test');
const assert = require('node:assert');

const { clamp } = require('../public/clamp.js');

test('a number above max is limited to max', () => {
  assert.strictEqual(clamp(12, 0, 10), 10);
  assert.strictEqual(clamp(11, 0, 10), 10);
});

test('a number below min is limited to min', () => {
  assert.strictEqual(clamp(-3, 0, 10), 0);
  assert.strictEqual(clamp(-1, 0, 10), 0);
  // A non-zero min tells min apart from 0 and from max.
  assert.strictEqual(clamp(2, 5, 10), 5);
  assert.strictEqual(clamp(-20, -10, -5), -10);
});

test('a number strictly inside the range is returned unchanged', () => {
  assert.strictEqual(clamp(4, 0, 10), 4);
});

test('a number equal to min or max is returned unchanged', () => {
  assert.strictEqual(clamp(10, 0, 10), 10);
  assert.strictEqual(clamp(0, 0, 10), 0);
  assert.strictEqual(clamp(5, 5, 10), 5);
});
