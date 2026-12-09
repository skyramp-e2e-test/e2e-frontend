'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { clamp } = require('../public/clamp');

test('a value above max is limited to max', () => {
  assert.equal(clamp(12, 0, 10), 10);
  assert.equal(clamp(11, 0, 10), 10);
});

test('a value below min is limited to min', () => {
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(clamp(-1, 0, 10), 0);
  assert.equal(clamp(-1, 5, 20), 5);
});

test('a value inside the range is returned unchanged', () => {
  assert.equal(clamp(4, 0, 10), 4);
});

test('a value equal to min or max is kept', () => {
  assert.equal(clamp(0, 0, 10), 0);
  assert.equal(clamp(10, 0, 10), 10);
});
