'use strict';

const { test } = require('node:test');
const assert = require('node:assert');

const { noteLabel } = require('../src/note-label');

test('prefixes a plain label with "Note: "', () => {
  assert.strictEqual(noteLabel('Groceries'), 'Note: Groceries');
  assert.strictEqual(noteLabel('é ✓'), 'Note: é ✓');
  assert.strictEqual(noteLabel('Note: x'), 'Note: Note: x');
});

test('trims surrounding whitespace and keeps inner whitespace', () => {
  assert.strictEqual(noteLabel('  Groceries  '), 'Note: Groceries');
  assert.strictEqual(noteLabel('\tA b\n'), 'Note: A b');
});

test('refuses an empty label with a TypeError', () => {
  assert.throws(() => noteLabel(''), TypeError);
});

test('refuses a whitespace-only label with a TypeError', () => {
  assert.throws(() => noteLabel('   '), TypeError);
  assert.throws(() => noteLabel('\n\t'), TypeError);
});

for (const [name, value] of [['null', null], ['undefined', undefined], ['a number', 42], ['an object', {}]]) {
  test(`refuses ${name} as a label with a TypeError instead of stringifying it`, () => {
    assert.throws(() => noteLabel(value), TypeError);
  });
}
