'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { formatCount } = require('../public/format-count.js');

test('a count of 0 reads "No items"', () => {
  assert.strictEqual(formatCount(0), 'No items');
});

test('a count of 1 reads "1 item" in the singular', () => {
  assert.strictEqual(formatCount(1), '1 item');
});

test('a count of 1000 or more is grouped with commas and plural', () => {
  assert.strictEqual(formatCount(1234), '1,234 items');
  assert.strictEqual(formatCount(1000000), '1,000,000 items');
});

test('a whole count from 2 to 999 is the plain number followed by "items"', () => {
  assert.strictEqual(formatCount(2), '2 items');
  assert.strictEqual(formatCount(999), '999 items');
});

test('a negative count reads "unavailable"', () => {
  assert.strictEqual(formatCount(-1), 'unavailable');
  assert.strictEqual(formatCount(-1234), 'unavailable');
});

test('a fractional count reads "unavailable"', () => {
  assert.strictEqual(formatCount(1.5), 'unavailable');
  assert.strictEqual(formatCount(0.5), 'unavailable');
});

test('a value that is not a finite number reads "unavailable"', () => {
  for (const value of ['3', '0', null, undefined, NaN, Infinity]) {
    assert.strictEqual(formatCount(value), 'unavailable', `formatCount(${String(value)})`);
  }
});
