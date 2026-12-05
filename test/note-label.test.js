'use strict';

const test = require('node:test');
const assert = require('node:assert');

const { noteLabel } = require('../src/note-label');

const NON_EMPTY_MESSAGE = /label must be a non-empty string/;

test('prefixes a plain non-empty label with "Note: "', () => {
  assert.strictEqual(noteLabel('Milk'), 'Note: Milk');
  assert.strictEqual(noteLabel('a b'), 'Note: a b');
  assert.strictEqual(noteLabel('x'), 'Note: x');
});

test('trims surrounding whitespace from the label', () => {
  assert.strictEqual(noteLabel('  Milk  '), 'Note: Milk');
  assert.strictEqual(noteLabel('\tMilk\n'), 'Note: Milk');
});

test('throws a TypeError for an empty label', () => {
  assert.throws(() => noteLabel(''), TypeError);
  assert.throws(() => noteLabel(''), NON_EMPTY_MESSAGE);
});

test('throws a TypeError for a whitespace-only label', () => {
  assert.throws(() => noteLabel('   '), TypeError);
  assert.throws(() => noteLabel('\t\n'), TypeError);
});

test('throws a TypeError for a non-string label instead of stringifying it', () => {
  assert.throws(() => noteLabel(), TypeError);
  for (const value of [undefined, null, 5, {}, ['a']]) {
    assert.throws(() => noteLabel(value), TypeError, `noteLabel(${JSON.stringify(value)}) should throw`);
  }
});
