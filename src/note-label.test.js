'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { noteLabel } = require('./note-label');

test('prefixes a non-empty label with "Note: "', () => {
  assert.strictEqual(noteLabel('Milk'), 'Note: Milk');
  assert.strictEqual(noteLabel('a'), 'Note: a');
  assert.strictEqual(noteLabel('two words'), 'Note: two words');
});

test('trims surrounding whitespace from the label and keeps inner whitespace', () => {
  assert.strictEqual(noteLabel('  Milk  '), 'Note: Milk');
  assert.strictEqual(noteLabel('\tMilk\n'), 'Note: Milk');
  assert.strictEqual(noteLabel(' a b '), 'Note: a b');
});

test('throws a TypeError for an empty label', () => {
  assert.throws(() => noteLabel(''), TypeError);
});

test('throws a TypeError for a whitespace-only label', () => {
  assert.throws(() => noteLabel('   '), TypeError);
  assert.throws(() => noteLabel('\t\n'), TypeError);
});

test('throws a TypeError for a label that is not a string', () => {
  assert.throws(() => noteLabel(), TypeError);
  for (const value of [undefined, null, 42, 0, {}]) {
    assert.throws(() => noteLabel(value), TypeError, `noteLabel(${JSON.stringify(value)}) should throw`);
  }
});
