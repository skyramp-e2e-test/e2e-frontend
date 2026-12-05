'use strict';

const test = require('node:test');
const assert = require('node:assert');

const { noteLabel } = require('../src/note-label');

test('noteLabel prefixes a non-empty label with "Note: " and keeps its inner characters', () => {
  assert.strictEqual(noteLabel('Groceries'), 'Note: Groceries');
  assert.strictEqual(noteLabel('a  b'), 'Note: a  b');
  assert.strictEqual(noteLabel('Ünïcode ✓'), 'Note: Ünïcode ✓');
  assert.strictEqual(noteLabel('0'), 'Note: 0');
});

test('noteLabel trims leading and trailing whitespace from the label', () => {
  assert.strictEqual(noteLabel('  padded  '), 'Note: padded');
  assert.strictEqual(noteLabel('\ttab\n'), 'Note: tab');
});

test('noteLabel throws a TypeError for an empty label', () => {
  assert.throws(() => noteLabel(''), TypeError);
});

test('noteLabel throws a TypeError for a whitespace-only label', () => {
  assert.throws(() => noteLabel('   '), TypeError);
  assert.throws(() => noteLabel('\n\t'), TypeError);
});

test('noteLabel throws a TypeError for a missing or non-string label', () => {
  assert.throws(() => noteLabel(), TypeError);
  for (const value of [undefined, null, 42, ['x'], {}]) {
    assert.throws(() => noteLabel(value), TypeError, `expected TypeError for ${JSON.stringify(value)}`);
  }
});
