'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { formatCount } = require('../public/format-count');

test('a count of 0 reads "No items"', () => {
  assert.strictEqual(formatCount(0), 'No items');
});

test('a count of 1 reads "1 item"', () => {
  assert.strictEqual(formatCount(1), '1 item');
});

test('a count above 1 reads "<n> items" with thousands separated by commas', () => {
  assert.strictEqual(formatCount(2), '2 items');
  assert.strictEqual(formatCount(999), '999 items');
  assert.strictEqual(formatCount(1000), '1,000 items');
  assert.strictEqual(formatCount(1234), '1,234 items');
  assert.strictEqual(formatCount(1234567), '1,234,567 items');
});

test('a fractional count reads "unavailable"', () => {
  assert.strictEqual(formatCount(2.5), 'unavailable');
  assert.strictEqual(formatCount(0.5), 'unavailable');
});

test('a negative count reads "unavailable"', () => {
  assert.strictEqual(formatCount(-1), 'unavailable');
  assert.strictEqual(formatCount(-1234), 'unavailable');
});

test('a value that is not a finite number reads "unavailable"', () => {
  assert.strictEqual(formatCount(NaN), 'unavailable');
  assert.strictEqual(formatCount(Infinity), 'unavailable');
  assert.strictEqual(formatCount('3'), 'unavailable');
  assert.strictEqual(formatCount(null), 'unavailable');
  assert.strictEqual(formatCount(undefined), 'unavailable');
});
