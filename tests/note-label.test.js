'use strict';

const test = require('node:test');
const assert = require('node:assert');

const { noteLabel } = require('../src/note-label');

test('prefixes a non-empty label with "Note: "', () => {
  assert.strictEqual(noteLabel('Buy milk'), 'Note: Buy milk');
  assert.strictEqual(noteLabel('x'), 'Note: x');
  assert.strictEqual(noteLabel('a  b'), 'Note: a  b');
  const long = 'y'.repeat(10000);
  assert.strictEqual(noteLabel(long), `Note: ${long}`);
});

test('drops leading and trailing whitespace around the label', () => {
  assert.strictEqual(noteLabel('  padded  '), 'Note: padded');
  assert.strictEqual(noteLabel('\tTab\n'), 'Note: Tab');
});

test('throws a TypeError for an empty label', () => {
  assert.throws(() => noteLabel(''), TypeError);
});

test('throws a TypeError for a whitespace-only label', () => {
  for (const value of [' ', '\t\n', ' ']) {
    assert.throws(() => noteLabel(value), TypeError, `label ${JSON.stringify(value)}`);
  }
});

test('throws a TypeError for a label that is not a string', () => {
  assert.throws(() => noteLabel(), TypeError, 'no argument');
  for (const value of [undefined, null, 0, 42, {}, ['a']]) {
    assert.throws(() => noteLabel(value), TypeError, `label ${JSON.stringify(value)}`);
  }
});
