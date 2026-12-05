'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const { noteLabel } = require('../src/note-label');

test('a non-empty string label yields "Note: " followed by the label', () => {
  assert.strictEqual(noteLabel('Hello'), 'Note: Hello');
  assert.strictEqual(noteLabel('a b'), 'Note: a b');
  assert.strictEqual(noteLabel('x'), 'Note: x');
});

test('an empty string label throws a TypeError', () => {
  assert.throws(() => noteLabel(''), TypeError);
});

test('a whitespace-only label counts as empty and throws a TypeError', () => {
  assert.throws(() => noteLabel('   '), TypeError);
  assert.throws(() => noteLabel('\t\n'), TypeError);
});

test('a label that is not a string throws a TypeError', () => {
  assert.throws(() => noteLabel(), TypeError);
  for (const value of [undefined, null, 5, 0, {}, ['a']]) {
    assert.throws(() => noteLabel(value), TypeError, `expected TypeError for ${JSON.stringify(value)}`);
  }
});
