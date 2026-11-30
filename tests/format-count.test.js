const { test } = require('node:test');
const assert = require('node:assert');
const { formatCount } = require('../public/format-count.js');

test('zero reads "No items"', () => {
  assert.strictEqual(formatCount(0), 'No items');
});

test('exactly one is singular', () => {
  assert.strictEqual(formatCount(1), '1 item');
});

test('thousands get a comma separator and plural', () => {
  assert.strictEqual(formatCount(1234), '1,234 items');
  assert.strictEqual(formatCount(1000000), '1,000,000 items');
});

test('other whole numbers of 2 or more are plural, with a separator from 1000', () => {
  assert.strictEqual(formatCount(2), '2 items');
  assert.strictEqual(formatCount(999), '999 items');
  assert.strictEqual(formatCount(1000), '1,000 items');
});

test('a negative whole number is unavailable', () => {
  assert.strictEqual(formatCount(-1), 'unavailable');
  assert.strictEqual(formatCount(-1234), 'unavailable');
});

test('a non-whole number is unavailable, not rounded', () => {
  assert.strictEqual(formatCount(1.5), 'unavailable');
  assert.strictEqual(formatCount(0.5), 'unavailable');
});

test('a value that is not a number, or NaN or Infinity, is unavailable', () => {
  for (const value of ['3', '0', null, undefined, NaN, Infinity, {}]) {
    assert.strictEqual(formatCount(value), 'unavailable', `formatCount(${String(value)})`);
  }
});

test('a numeric string is not coerced to a count', () => {
  assert.strictEqual(formatCount('1234'), 'unavailable');
  assert.strictEqual(formatCount('1'), 'unavailable');
});
