'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { clamp } = require('../public/clamp.js');

test('limits a value above max to max', () => {
  assert.equal(clamp(12, 0, 10), 10);
  assert.equal(clamp(11, 0, 10), 10);
});

test('limits a value below min to min', () => {
  assert.equal(clamp(-3, 0, 10), 0);
  assert.equal(clamp(-1, 0, 10), 0);
  assert.equal(clamp(3, 5, 10), 5);
});

test('returns a value inside the range unchanged', () => {
  assert.equal(clamp(4, 0, 10), 4);
});

test('includes the bounds: a value equal to min or max is returned as is', () => {
  assert.equal(clamp(0, 0, 10), 0);
  assert.equal(clamp(10, 0, 10), 10);
  assert.equal(clamp(5, 5, 10), 5);
});
