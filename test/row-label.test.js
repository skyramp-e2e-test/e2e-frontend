'use strict';

const test = require('node:test');
const assert = require('node:assert');

const { rowLabel } = require('../src/row-label.js');

const MESSAGE = 'rowLabel: label must be a non-empty string';

test('prefixes a non-empty label with "Row: "', () => {
  assert.strictEqual(rowLabel('Apples'), 'Row: Apples');
  assert.strictEqual(rowLabel('x'), 'Row: x');
  assert.strictEqual(rowLabel('Café ✓'), 'Row: Café ✓');
});

test('trims surrounding whitespace and keeps inner whitespace', () => {
  assert.strictEqual(rowLabel('  Apples  '), 'Row: Apples');
  assert.strictEqual(rowLabel('\tx\n'), 'Row: x');
  assert.strictEqual(rowLabel(' a  b '), 'Row: a  b');
});

test('throws a TypeError for an empty or whitespace-only label', () => {
  for (const label of ['', '   ', ' \t\n ']) {
    assert.throws(() => rowLabel(label), { name: 'TypeError', message: MESSAGE }, JSON.stringify(label));
  }
});

test('throws a TypeError for a label that is not a string', () => {
  assert.throws(() => rowLabel(), { name: 'TypeError', message: MESSAGE }, 'missing');
  for (const label of [undefined, null, 42, 0, ['x']]) {
    assert.throws(() => rowLabel(label), { name: 'TypeError', message: MESSAGE }, String(label));
  }
});
