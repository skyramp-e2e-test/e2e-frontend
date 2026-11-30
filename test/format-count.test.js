const { test } = require('node:test');
const assert = require('node:assert');
const { formatCount } = require('../public/format-count.js');

test('zero items reads "No items"', () => {
  assert.strictEqual(formatCount(0), 'No items');
});

test('one item reads singular "1 item"', () => {
  assert.strictEqual(formatCount(1), '1 item');
});

test('two or more read plural "<n> items" with comma thousands separators', () => {
  assert.strictEqual(formatCount(2), '2 items');
  assert.strictEqual(formatCount(999), '999 items');
  assert.strictEqual(formatCount(1000), '1,000 items');
  assert.strictEqual(formatCount(1234), '1,234 items');
  assert.strictEqual(formatCount(1234567), '1,234,567 items');
});

test('a negative count reads "unavailable"', () => {
  assert.strictEqual(formatCount(-1), 'unavailable');
  assert.strictEqual(formatCount(-1234), 'unavailable');
});

test('a number that is not whole reads "unavailable"', () => {
  assert.strictEqual(formatCount(0.5), 'unavailable');
  assert.strictEqual(formatCount(1.5), 'unavailable');
  assert.strictEqual(formatCount(2.25), 'unavailable');
});

test('a value that is not a finite number reads "unavailable"', () => {
  assert.strictEqual(formatCount(NaN), 'unavailable');
  assert.strictEqual(formatCount(Infinity), 'unavailable');
  assert.strictEqual(formatCount('5'), 'unavailable');
  assert.strictEqual(formatCount('0'), 'unavailable');
  assert.strictEqual(formatCount(null), 'unavailable');
  assert.strictEqual(formatCount(undefined), 'unavailable');
});
