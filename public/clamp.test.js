'use strict';

const { test } = require('node:test');
const assert = require('node:assert');

const { clamp } = require('./clamp.js');

test('a value above max returns max', () => {
  assert.strictEqual(clamp(12, 0, 10), 10);
  assert.strictEqual(clamp(10.5, 0, 10), 10);
  assert.strictEqual(clamp(0, -10, -5), -5);
});

test('a value just below min returns min, not max', () => {
  assert.strictEqual(clamp(-3, 0, 10), 0);
  assert.strictEqual(clamp(-0.5, 0, 10), 0);
});

test('a value far below min returns min, not max', () => {
  assert.strictEqual(clamp(-1e9, 0, 10), 0);
});

test('a value below a negative range returns min, not max', () => {
  assert.strictEqual(clamp(-20, -10, -5), -10);
});

test('a value strictly inside the range is returned unchanged', () => {
  assert.strictEqual(clamp(4, 0, 10), 4);
  assert.strictEqual(clamp(-7, -10, -5), -7);
});

test('a value equal to min or max is returned as is', () => {
  assert.strictEqual(clamp(0, 0, 10), 0);
  assert.strictEqual(clamp(10, 0, 10), 10);
});

test('the module exports clamp as a named function', () => {
  assert.strictEqual(typeof require('./clamp.js').clamp, 'function');
});
