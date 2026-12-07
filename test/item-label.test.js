'use strict';

const test = require('node:test');
const assert = require('node:assert');

const itemLabelModule = require('../src/item-label');
const { itemLabel } = itemLabelModule;

test('exports itemLabel as a named CommonJS export', () => {
  assert.strictEqual(typeof itemLabelModule.itemLabel, 'function');
});

test('prefixes a non-empty string label with "Item: "', () => {
  assert.strictEqual(itemLabel('Apple'), 'Item: Apple');
  assert.strictEqual(itemLabel('a'), 'Item: a');
});

test('trims leading and trailing whitespace but keeps inner whitespace', () => {
  assert.strictEqual(itemLabel('  Green Apple \t'), 'Item: Green Apple');
});

test('throws a TypeError for an empty string label', () => {
  assert.throws(() => itemLabel(''), TypeError);
});

test('throws a TypeError for a whitespace-only label', () => {
  assert.throws(() => itemLabel('   '), TypeError);
  assert.throws(() => itemLabel('\n\t'), TypeError);
});

test('throws a TypeError for a non-string label instead of converting it', () => {
  assert.throws(() => itemLabel(), TypeError);
  assert.throws(() => itemLabel(undefined), TypeError);
  assert.throws(() => itemLabel(null), TypeError);
  assert.throws(() => itemLabel(42), TypeError);
  assert.throws(() => itemLabel(0), TypeError);
  assert.throws(() => itemLabel({ name: 'Apple' }), TypeError);
  assert.throws(() => itemLabel(['Apple']), TypeError);
});
