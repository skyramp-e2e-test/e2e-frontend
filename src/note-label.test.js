'use strict';

const test = require('node:test');
const assert = require('node:assert');

const { noteLabel } = require('./note-label');

test('a non-empty string label is returned after "Note: " as given', () => {
  assert.strictEqual(noteLabel('Milk'), 'Note: Milk');
  assert.strictEqual(noteLabel('buy  milk'), 'Note: buy  milk');
  assert.strictEqual(noteLabel('café ☕'), 'Note: café ☕');
  assert.strictEqual(noteLabel('x'), 'Note: x');
});

test('leading and trailing whitespace of the label is trimmed', () => {
  assert.strictEqual(noteLabel('  Milk  '), 'Note: Milk');
  assert.strictEqual(noteLabel('\t\nMilk\n'), 'Note: Milk');
});

test('an empty string label throws a TypeError', () => {
  assert.throws(() => noteLabel(''), TypeError);
});

test('a whitespace-only label throws a TypeError', () => {
  assert.throws(() => noteLabel('   '), TypeError);
  assert.throws(() => noteLabel(' \t\n'), TypeError);
});

test('a label that is not a string throws a TypeError instead of being coerced', () => {
  assert.throws(() => noteLabel(), TypeError);
  for (const value of [undefined, null, 42, 0, true, {}, ['a']]) {
    assert.throws(() => noteLabel(value), TypeError, `noteLabel(${JSON.stringify(value)}) should throw`);
  }
});
