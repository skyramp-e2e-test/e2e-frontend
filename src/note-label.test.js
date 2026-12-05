'use strict';

const test = require('node:test');
const assert = require('node:assert');

const { noteLabel } = require('./note-label.js');

test('prefixes a non-empty label with "Note: "', () => {
  assert.strictEqual(noteLabel('Groceries'), 'Note: Groceries');
  assert.strictEqual(noteLabel('x'), 'Note: x');
});

test('trims surrounding whitespace and keeps internal whitespace', () => {
  assert.strictEqual(noteLabel('  Groceries  '), 'Note: Groceries');
  assert.strictEqual(noteLabel('\tx\n'), 'Note: x');
  assert.strictEqual(noteLabel('a  b'), 'Note: a  b');
});

test('throws a TypeError for an empty label', () => {
  assert.throws(() => noteLabel(''), {
    name: 'TypeError',
    message: /non-empty string/,
  });
});

test('throws a TypeError for a whitespace-only label', () => {
  assert.throws(() => noteLabel('   '), TypeError);
  assert.throws(() => noteLabel('\n\t'), TypeError);
});

test('throws a TypeError for a non-string label', () => {
  const values = [undefined, null, 42, 0, {}, [], true];
  assert.strictEqual(values.length, 7);
  for (const value of values) {
    assert.throws(() => noteLabel(value), TypeError, `expected TypeError for ${String(value)}`);
  }
  assert.throws(() => noteLabel(), TypeError);
});
