'use strict';

const test = require('node:test');
const assert = require('node:assert');

const { itemLabel } = require('../src/item-label');

const NON_EMPTY_MESSAGE = /label must be a non-empty string/;

test('prefixes a non-empty label with "Item: "', () => {
  assert.strictEqual(itemLabel('Apple'), 'Item: Apple');
  assert.strictEqual(itemLabel('Green apple'), 'Item: Green apple');
  assert.strictEqual(itemLabel('0'), 'Item: 0');
  assert.strictEqual(itemLabel('Café ☕'), 'Item: Café ☕');
});

test('drops leading and trailing whitespace from the label', () => {
  assert.strictEqual(itemLabel('  Apple  '), 'Item: Apple');
  assert.strictEqual(itemLabel('\tApple\n'), 'Item: Apple');
});

test('throws a TypeError for an empty label', () => {
  assert.throws(() => itemLabel(''), (err) => {
    assert.ok(err instanceof TypeError);
    assert.match(err.message, NON_EMPTY_MESSAGE);
    return true;
  });
});

test('throws a TypeError for a whitespace-only label', () => {
  for (const value of ['   ', '\t\n', ' ']) {
    assert.throws(() => itemLabel(value), TypeError, `itemLabel(${JSON.stringify(value)}) should throw`);
  }
});

test('throws a TypeError for a label that is not a string', () => {
  assert.throws(() => itemLabel(), TypeError);
  const values = [undefined, null, 0, 42, true, {}, [], ['a']];
  for (const value of values) {
    assert.throws(() => itemLabel(value), TypeError, `itemLabel(${JSON.stringify(value)}) should throw`);
  }
});
