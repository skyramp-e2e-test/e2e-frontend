'use strict';

const test = require('node:test');
const assert = require('node:assert');

const { noteLabel } = require('../src/note-label.js');

test('prefixes a non-empty label with "Note: "', () => {
  assert.strictEqual(noteLabel('Milk'), 'Note: Milk');
  assert.strictEqual(noteLabel('a'), 'Note: a');
});

test('keeps inner whitespace and non-ASCII characters as given', () => {
  assert.strictEqual(noteLabel('two  words'), 'Note: two  words');
  assert.strictEqual(noteLabel('café ✓'), 'Note: café ✓');
});

test('drops leading and trailing whitespace around the label', () => {
  assert.strictEqual(noteLabel('  Milk \n'), 'Note: Milk');
  assert.strictEqual(noteLabel('\tMilk'), 'Note: Milk');
});

test('throws a TypeError for an empty or whitespace-only label', () => {
  assert.throws(() => noteLabel(''), TypeError);
  assert.throws(() => noteLabel('   '), TypeError);
  assert.throws(() => noteLabel('\t\n'), TypeError);
});

test('throws a TypeError for a label that is not a string', () => {
  assert.throws(() => noteLabel(), TypeError);
  assert.throws(() => noteLabel(undefined), TypeError);
  assert.throws(() => noteLabel(null), TypeError);
  assert.throws(() => noteLabel(42), TypeError);
  assert.throws(() => noteLabel(['x']), TypeError);
  assert.throws(() => noteLabel({ toString() { return 'x'; } }), TypeError);
});
