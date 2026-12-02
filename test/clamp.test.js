'use strict';

const test = require('node:test');
const assert = require('node:assert');

const { clamp } = require('../public/clamp.js');

test('a number above max returns max', () => {
  assert.strictEqual(clamp(12, 0, 10), 10);
  assert.strictEqual(clamp(11, 0, 10), 10);
});

test('a number below min returns min', () => {
  assert.strictEqual(clamp(-3, 0, 10), 0);
  assert.strictEqual(clamp(-1, 0, 10), 0);
  assert.strictEqual(clamp(4, 5, 10), 5);
});

test('a number below min returns min, not max (docblock example clamp(-3, 0, 10))', () => {
  assert.strictEqual(clamp(-3, 0, 10), 0);
});

test('a number strictly within the range is returned unchanged', () => {
  assert.strictEqual(clamp(4, 0, 10), 4);
  assert.strictEqual(clamp(0.5, 0, 10), 0.5);
  assert.strictEqual(clamp(-5, -10, -1), -5);
});

test('a number equal to max is included and returns max', () => {
  assert.strictEqual(clamp(10, 0, 10), 10);
});

test('a number equal to min is included and returns min', () => {
  assert.strictEqual(clamp(0, 0, 10), 0);
  assert.strictEqual(clamp(-10, -10, -1), -10);
});
