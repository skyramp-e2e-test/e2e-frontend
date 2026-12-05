'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { noteLabel } = require('../src/note-label.js');

test('a non-empty string label is returned prefixed with "Note: "', () => {
  assert.strictEqual(noteLabel('Groceries'), 'Note: Groceries');
  assert.strictEqual(noteLabel('x'), 'Note: x');
  assert.strictEqual(noteLabel('a  b'), 'Note: a  b');
});

test('an empty string label throws a TypeError', () => {
  assert.throws(() => noteLabel(''), TypeError);
});

test('a whitespace-only label counts as empty and throws a TypeError', () => {
  assert.throws(() => noteLabel('   '), TypeError);
  assert.throws(() => noteLabel('\t\n '), TypeError);
});

test('a label that is not a string (missing, null, number) throws a TypeError', () => {
  assert.throws(() => noteLabel(), TypeError);
  assert.throws(() => noteLabel(null), TypeError);
  assert.throws(() => noteLabel(5), TypeError);
});
