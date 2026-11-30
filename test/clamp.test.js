'use strict';

const test = require('node:test');
const assert = require('node:assert');

const { clamp } = require('../src/clamp');

test('a value above max is limited to max', () => {
  assert.strictEqual(clamp(12, 0, 10), 10);
  assert.strictEqual(clamp(11, 0, 10), 10);
  assert.strictEqual(clamp(10.5, 0, 10), 10);
});

test('a value below min is limited to min, never max', () => {
  assert.strictEqual(clamp(-3, 0, 10), 0);
  assert.strictEqual(clamp(-1, 0, 10), 0);
  assert.strictEqual(clamp(-100, -50, -10), -50);
});

test('a value strictly inside the range is returned unchanged', () => {
  assert.strictEqual(clamp(4, 0, 10), 4);
  assert.strictEqual(clamp(1, 0, 10), 1);
  assert.strictEqual(clamp(9, 0, 10), 9);
});

test('the max bound is included: n equal to max is returned as is', () => {
  assert.strictEqual(clamp(10, 0, 10), 10);
});

test('the min bound is included: n equal to min is returned as is', () => {
  assert.strictEqual(clamp(0, 0, 10), 0);
  assert.strictEqual(clamp(-50, -50, -10), -50);
});
