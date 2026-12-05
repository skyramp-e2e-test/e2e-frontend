'use strict';

const { test } = require('node:test');
const assert = require('node:assert');

const { noteLabel } = require('../src/note-label.js');

function isNonEmptyStringTypeError(err) {
  return err instanceof TypeError && /non-empty string/.test(err.message);
}

test('a plain label is prefixed with "Note: " and inner whitespace is kept', () => {
  assert.strictEqual(noteLabel('Milk'), 'Note: Milk');
  assert.strictEqual(noteLabel('a b'), 'Note: a b');
});

test('leading and trailing whitespace around the label is trimmed', () => {
  assert.strictEqual(noteLabel('  Milk  '), 'Note: Milk');
  assert.strictEqual(noteLabel('\tMilk\n'), 'Note: Milk');
});

test('a single-character label is accepted', () => {
  assert.strictEqual(noteLabel('x'), 'Note: x');
});

test('an empty string label throws a TypeError', () => {
  assert.throws(() => noteLabel(''), isNonEmptyStringTypeError);
});

for (const [name, value] of [
  ['a space', ' '],
  ['tab and newline', '\t\n'],
  ['a no-break space', ' '],
]) {
  test(`a whitespace-only label (${name}) throws a TypeError`, () => {
    assert.throws(() => noteLabel(value), isNonEmptyStringTypeError);
  });
}

test('a call with no label throws a TypeError', () => {
  assert.throws(() => noteLabel(), isNonEmptyStringTypeError);
});

for (const [name, value] of [
  ['undefined', undefined],
  ['null', null],
  ['a number', 42],
  ['a boolean', true],
  ['an object', {}],
  ['an array of strings', ['a']],
  ['a String object', new String('x')],
]) {
  test(`a non-string label (${name}) throws a TypeError rather than being coerced`, () => {
    assert.throws(() => noteLabel(value), isNonEmptyStringTypeError);
  });
}
