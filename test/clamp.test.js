'use strict';

const test = require('node:test');
const assert = require('node:assert');

const { clamp } = require('../public/clamp.js');

test('a number above max is limited to max', () => {
  assert.strictEqual(clamp(12, 0, 10), 10);
  assert.strictEqual(clamp(11, 0, 10), 10);
  assert.strictEqual(clamp(7, -2, 3), 3);
});

test('a number below min is limited to min, not max', () => {
  assert.strictEqual(clamp(-3, 0, 10), 0);
  assert.strictEqual(clamp(-1, 0, 10), 0);
  assert.strictEqual(clamp(-5, -2, 3), -2);
});

test('a number inside the range is returned unchanged', () => {
  assert.strictEqual(clamp(4, 0, 10), 4);
});

test('the bounds themselves are included in the range', () => {
  assert.strictEqual(clamp(0, 0, 10), 0);
  assert.strictEqual(clamp(10, 0, 10), 10);
});
