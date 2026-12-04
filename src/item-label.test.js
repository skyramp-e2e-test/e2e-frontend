'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { itemLabel } = require('./item-label');

test('prefixes a plain label with "Item: "', () => {
  assert.strictEqual(itemLabel('Widget'), 'Item: Widget');
  assert.strictEqual(itemLabel('a b'), 'Item: a b');
  assert.strictEqual(itemLabel('Item: x'), 'Item: Item: x');
});

test('trims leading and trailing whitespace before prefixing', () => {
  assert.strictEqual(itemLabel('  Widget  '), 'Item: Widget');
  assert.strictEqual(itemLabel('\tA b\n'), 'Item: A b');
});

test('throws a TypeError for an empty label', () => {
  assert.throws(() => itemLabel(''), TypeError);
});

test('throws a TypeError for a whitespace-only label', () => {
  assert.throws(() => itemLabel('   '), TypeError);
  assert.throws(() => itemLabel('\n\t'), TypeError);
});

test('throws a TypeError for a label that is not a string', () => {
  assert.throws(() => itemLabel(), TypeError);
  for (const value of [undefined, null, 42, { name: 'x' }]) {
    assert.throws(() => itemLabel(value), TypeError, `expected TypeError for ${String(value)}`);
  }
});
