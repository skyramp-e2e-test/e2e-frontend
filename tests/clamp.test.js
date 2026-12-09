'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { clamp } = require('../public/clamp');

test('a value above max is limited to max', () => {
  assert.strictEqual(clamp(12, 0, 10), 10);
  assert.strictEqual(clamp(11, 0, 10), 10);
});

test('a value below min is limited to min', () => {
  assert.strictEqual(clamp(-3, 0, 10), 0);
  assert.strictEqual(clamp(-1, 0, 10), 0);
  assert.strictEqual(clamp(2, 5, 8), 5);
});

test('a value inside the range is returned unchanged', () => {
  assert.strictEqual(clamp(4, 0, 10), 4);
});

test('the bounds themselves are inside the range', () => {
  assert.strictEqual(clamp(0, 0, 10), 0);
  assert.strictEqual(clamp(10, 0, 10), 10);
});
