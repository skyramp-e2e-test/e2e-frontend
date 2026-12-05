'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { noteLabel } = require('../src/note-label');

test('prefixes a non-empty string label with "Note: "', () => {
  assert.strictEqual(noteLabel('Groceries'), 'Note: Groceries');
  assert.strictEqual(noteLabel('x'), 'Note: x');
  assert.strictEqual(noteLabel('café ☕'), 'Note: café ☕');
});

test('trims surrounding whitespace of the label and keeps interior whitespace', () => {
  assert.strictEqual(noteLabel('  Groceries  '), 'Note: Groceries');
  assert.strictEqual(noteLabel('\t\nA\n'), 'Note: A');
  assert.strictEqual(noteLabel(' a  b '), 'Note: a  b');
});

test('throws a TypeError for an empty string label', () => {
  assert.throws(() => noteLabel(''), TypeError);
});

test('throws a TypeError for a whitespace-only label', () => {
  assert.throws(() => noteLabel('   '), TypeError);
  assert.throws(() => noteLabel('\t\n'), TypeError);
});

test('throws a TypeError for a label that is not a string', () => {
  assert.throws(() => noteLabel(), TypeError);
  for (const value of [undefined, null, 42, 0, true, {}, ['a']]) {
    assert.throws(() => noteLabel(value), TypeError, `expected a TypeError for ${JSON.stringify(value)}`);
  }
});
