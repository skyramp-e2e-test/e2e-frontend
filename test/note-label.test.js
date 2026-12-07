'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { noteLabel } = require('../src/note-label');

test('a non-empty string label yields "Note: " followed by the label', () => {
  assert.strictEqual(noteLabel('Urgent'), 'Note: Urgent');
  assert.strictEqual(noteLabel('two words'), 'Note: two words');
  assert.strictEqual(noteLabel('0'), 'Note: 0');
});

test('surrounding whitespace is trimmed and inner whitespace is kept', () => {
  assert.strictEqual(noteLabel('  Urgent  '), 'Note: Urgent');
  assert.strictEqual(noteLabel('\tx\n'), 'Note: x');
  assert.strictEqual(noteLabel(' a  b '), 'Note: a  b');
});

test('an empty string label throws a TypeError', () => {
  assert.throws(() => noteLabel(''), TypeError);
});

test('a whitespace-only label throws a TypeError', () => {
  assert.throws(() => noteLabel('   '), TypeError);
  assert.throws(() => noteLabel('\t\n'), TypeError);
});

test('a label that is not a string throws a TypeError', () => {
  assert.throws(() => noteLabel(), TypeError);
  for (const value of [undefined, null, 42, 0, true, {}, ['a']]) {
    assert.throws(() => noteLabel(value), TypeError, `expected a TypeError for ${JSON.stringify(value)}`);
  }
});
