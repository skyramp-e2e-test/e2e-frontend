'use strict';

const test = require('node:test');
const assert = require('node:assert');

const { noteLabel } = require('../src/note-label');

test('prefixes a non-empty label with "Note: "', () => {
  assert.strictEqual(noteLabel('Groceries'), 'Note: Groceries');
  assert.strictEqual(noteLabel('x'), 'Note: x');
});

test('trims surrounding whitespace and keeps inner whitespace', () => {
  assert.strictEqual(noteLabel('  Groceries  '), 'Note: Groceries');
  assert.strictEqual(noteLabel('\tGroceries\n'), 'Note: Groceries');
  assert.strictEqual(noteLabel(' a  b '), 'Note: a  b');
});

test('throws a TypeError for an empty label', () => {
  assert.throws(() => noteLabel(''), TypeError);
});

test('throws a TypeError for a whitespace-only label', () => {
  assert.throws(() => noteLabel('   '), TypeError);
  assert.throws(() => noteLabel('\t\n'), TypeError);
});

for (const [name, value] of [
  ['undefined', undefined],
  ['null', null],
  ['a number', 42],
  ['an object', {}],
  ['an array', ['x']],
]) {
  test(`throws a TypeError for ${name} as the label`, () => {
    assert.throws(() => noteLabel(value), TypeError);
  });
}
