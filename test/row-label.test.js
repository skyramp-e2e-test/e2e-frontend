'use strict';

const test = require('node:test');
const assert = require('node:assert');

const { rowLabel } = require('../src/row-label');

test('prefixes a non-empty string label with "Row: "', () => {
  assert.strictEqual(rowLabel('Widget'), 'Row: Widget');
  assert.strictEqual(rowLabel('0'), 'Row: 0');
});

test('trims surrounding whitespace and keeps inner whitespace', () => {
  assert.strictEqual(rowLabel('  Widget  '), 'Row: Widget');
  assert.strictEqual(rowLabel('\tA B\n'), 'Row: A B');
});

test('throws a TypeError for an empty label', () => {
  assert.throws(() => rowLabel(''), TypeError);
});

test('throws a TypeError for a whitespace-only label', () => {
  assert.throws(() => rowLabel('   '), TypeError);
  assert.throws(() => rowLabel('\n\t'), TypeError);
});

test('throws a TypeError for a non-string label instead of stringifying it', () => {
  for (const value of [undefined, null, 42, {}, ['a']]) {
    assert.throws(() => rowLabel(value), TypeError, `rowLabel(${JSON.stringify(value)}) should throw`);
  }
});
