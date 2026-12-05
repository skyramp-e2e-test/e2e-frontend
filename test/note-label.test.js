'use strict';

const { test } = require('node:test');
const assert = require('node:assert');

const { noteLabel } = require('../src/note-label');

test('prefixes a non-empty label with "Note: "', () => {
  assert.strictEqual(noteLabel('Groceries'), 'Note: Groceries');
  assert.strictEqual(noteLabel('0'), 'Note: 0');
});

test('drops leading and trailing whitespace but keeps inner whitespace', () => {
  assert.strictEqual(noteLabel('  Groceries  '), 'Note: Groceries');
  assert.strictEqual(noteLabel('\tx\n'), 'Note: x');
  assert.strictEqual(noteLabel('a  b'), 'Note: a  b');
});

test('refuses an empty label with a TypeError', () => {
  assert.throws(() => noteLabel(''), TypeError);
});

test('refuses a whitespace-only label with a TypeError', () => {
  assert.throws(() => noteLabel('   '), TypeError);
  assert.throws(() => noteLabel('\n\t'), TypeError);
});

test('refuses a label that is not a string with a TypeError', () => {
  assert.throws(() => noteLabel(), TypeError);
  assert.throws(() => noteLabel(null), TypeError);
  assert.throws(() => noteLabel(5), TypeError);
  assert.throws(() => noteLabel(['x']), TypeError);
});
