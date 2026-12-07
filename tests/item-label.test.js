'use strict';

const { test } = require('node:test');
const assert = require('node:assert');

const { itemLabel } = require('../src/item-label');

test('a non-empty label is returned prefixed with "Item: "', () => {
  assert.strictEqual(itemLabel('Widget'), 'Item: Widget');
  assert.strictEqual(itemLabel('a'), 'Item: a');
});

test('leading and trailing whitespace of the label is removed', () => {
  assert.strictEqual(itemLabel('  Widget  '), 'Item: Widget');
  assert.strictEqual(itemLabel('\tWidget\n'), 'Item: Widget');
});

test('whitespace inside the label is kept as given', () => {
  assert.strictEqual(itemLabel('a  b'), 'Item: a  b');
});

test('an empty string label throws a TypeError', () => {
  assert.throws(() => itemLabel(''), TypeError);
});

test('a whitespace-only label throws a TypeError', () => {
  assert.throws(() => itemLabel('   '), TypeError);
  assert.throws(() => itemLabel('\n\t'), TypeError);
});

test('a non-string label throws a TypeError', () => {
  assert.throws(() => itemLabel(), TypeError);
  for (const value of [null, 5, {}, ['x'], new String('x')]) {
    assert.throws(() => itemLabel(value), TypeError, `expected TypeError for ${String(value)}`);
  }
});
