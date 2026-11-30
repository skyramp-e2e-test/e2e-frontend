'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { formatCount } = require('../public/format-count.js');

test('a count of 0 reads "No items"', () => {
  assert.strictEqual(formatCount(0), 'No items');
});

test('a count of 1 uses the singular', () => {
  assert.strictEqual(formatCount(1), '1 item');
});

test('a whole number of 2 or more uses the plural with thousands separators', () => {
  assert.strictEqual(formatCount(2), '2 items');
  assert.strictEqual(formatCount(1234), '1,234 items');
  assert.strictEqual(formatCount(1000000), '1,000,000 items');
});

test('a negative number reads "unavailable"', () => {
  assert.strictEqual(formatCount(-1), 'unavailable');
});

test('a number that is not whole reads "unavailable"', () => {
  assert.strictEqual(formatCount(1.5), 'unavailable');
  assert.strictEqual(formatCount(0.5), 'unavailable');
});

test('a value that is not a finite number reads "unavailable"', () => {
  assert.strictEqual(formatCount(NaN), 'unavailable');
  assert.strictEqual(formatCount(Infinity), 'unavailable');
  assert.strictEqual(formatCount('5'), 'unavailable');
  assert.strictEqual(formatCount(null), 'unavailable');
  assert.strictEqual(formatCount(undefined), 'unavailable');
});
