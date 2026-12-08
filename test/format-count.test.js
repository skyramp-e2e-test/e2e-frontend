'use strict';

const test = require('node:test');
const assert = require('node:assert');

const { formatCount } = require('../src/format-count.js');

test('a count of 0 is shown as "No items"', () => {
  assert.strictEqual(formatCount(0), 'No items');
  assert.strictEqual(formatCount(-0), 'No items');
});

test('a count of 1 uses the singular "1 item"', () => {
  assert.strictEqual(formatCount(1), '1 item');
});

test('a count greater than 1 uses the plural "<n> items" with the plain number', () => {
  assert.strictEqual(formatCount(2), '2 items');
  assert.strictEqual(formatCount(12), '12 items');
  assert.strictEqual(formatCount(1000), '1000 items');
});

test('a negative count is refused with a RangeError', () => {
  assert.throws(() => formatCount(-1), RangeError);
});

test('a fractional count is refused with a RangeError', () => {
  assert.throws(() => formatCount(1.5), RangeError);
  assert.throws(() => formatCount(0.5), RangeError);
});

for (const [label, value] of [
  ['a numeric string', '3'],
  ['null', null],
  ['undefined', undefined],
  ['NaN', NaN],
  ['Infinity', Infinity],
]) {
  test(`${label} is refused with a RangeError rather than formatted`, () => {
    assert.throws(() => formatCount(value), RangeError);
  });
}
