'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { clamp } = require('../public/clamp.js');

test('a value above max returns max', () => {
  assert.strictEqual(clamp(12, 0, 10), 10);
  assert.strictEqual(clamp(11, 0, 10), 10);
  assert.strictEqual(clamp(-1, -10, -5), -5);
});

test('a value below min returns min, not max', () => {
  assert.strictEqual(clamp(-3, 0, 10), 0);
  assert.strictEqual(clamp(-1, 0, 10), 0);
  assert.strictEqual(clamp(2, 5, 10), 5);
  assert.strictEqual(clamp(-20, -10, -5), -10);
  assert.notStrictEqual(clamp(2, 5, 10), 10);
});

test('a value strictly inside the range is returned unchanged', () => {
  assert.strictEqual(clamp(4, 0, 10), 4);
  assert.strictEqual(clamp(0.5, 0, 1), 0.5);
  assert.strictEqual(clamp(-7, -10, -5), -7);
});

test('a value equal to min or max is returned as is', () => {
  assert.strictEqual(clamp(0, 0, 10), 0);
  assert.strictEqual(clamp(10, 0, 10), 10);
  assert.strictEqual(clamp(5, 5, 10), 5);
});
