'use strict';

const test = require('node:test');
const assert = require('node:assert');

const { noteLabel } = require('../src/note-label');

test('a non-empty string label is returned prefixed with "Note: "', () => {
  assert.strictEqual(noteLabel('Buy milk'), 'Note: Buy milk');
  assert.strictEqual(noteLabel('x'), 'Note: x');
  assert.strictEqual(noteLabel('a  b'), 'Note: a  b');
});

test('leading and trailing whitespace of the label is trimmed', () => {
  assert.strictEqual(noteLabel('  hi  '), 'Note: hi');
  assert.strictEqual(noteLabel('\tA b\n'), 'Note: A b');
});

test('an empty string label throws a TypeError', () => {
  assert.throws(() => noteLabel(''), TypeError);
});

test('a whitespace-only label throws a TypeError', () => {
  assert.throws(() => noteLabel('   '), TypeError);
  assert.throws(() => noteLabel('\n\t'), TypeError);
});

test('a label that is not a string throws a TypeError', () => {
  assert.throws(() => noteLabel(), TypeError);
  for (const value of [undefined, null, 5, {}, ['x'], true]) {
    assert.throws(() => noteLabel(value), TypeError, `expected TypeError for ${JSON.stringify(value)}`);
  }
});
