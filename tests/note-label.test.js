'use strict';

const { test } = require('node:test');
const assert = require('node:assert');

const { noteLabel } = require('../src/note-label');

const NON_EMPTY_MESSAGE = /non-empty string/;

test('a non-empty string label is returned prefixed with "Note: "', () => {
  assert.strictEqual(noteLabel('Milk'), 'Note: Milk');
  assert.strictEqual(noteLabel('0'), 'Note: 0');
  assert.strictEqual(noteLabel('x'), 'Note: x');
});

test('surrounding whitespace is trimmed and inner whitespace is kept', () => {
  assert.strictEqual(noteLabel('  Milk  '), 'Note: Milk');
  assert.strictEqual(noteLabel('\tMilk\n'), 'Note: Milk');
  assert.strictEqual(noteLabel('a  b'), 'Note: a  b');
});

test('an empty string label throws a TypeError', () => {
  assert.throws(() => noteLabel(''), (err) => {
    assert.ok(err instanceof TypeError, `expected TypeError, got ${err && err.constructor.name}`);
    assert.match(err.message, NON_EMPTY_MESSAGE);
    return true;
  });
});

test('a whitespace-only label counts as empty and throws a TypeError', () => {
  for (const value of [' ', '   ', '\t\n']) {
    assert.throws(() => noteLabel(value), TypeError, `noteLabel(${JSON.stringify(value)}) should throw a TypeError`);
  }
});

test('a label that is not a string throws a TypeError instead of being coerced', () => {
  assert.throws(() => noteLabel(), TypeError, 'noteLabel() should throw a TypeError');
  const values = [undefined, null, 0, 42, true, {}, ['a']];
  for (const value of values) {
    assert.throws(() => noteLabel(value), TypeError, `noteLabel(${String(value)}) should throw a TypeError`);
  }
});
