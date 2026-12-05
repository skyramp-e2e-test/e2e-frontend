'use strict';

const test = require('node:test');
const assert = require('node:assert');

const { noteLabel } = require('../src/note-label.js');

test('prefixes a non-empty label with "Note: "', () => {
  assert.strictEqual(noteLabel('Urgent'), 'Note: Urgent');
  assert.strictEqual(noteLabel('x'), 'Note: x');
  assert.strictEqual(noteLabel('Note: x'), 'Note: Note: x');
});

test('trims surrounding whitespace and keeps interior whitespace', () => {
  assert.strictEqual(noteLabel('  Urgent  '), 'Note: Urgent');
  assert.strictEqual(noteLabel('\tUrgent\n'), 'Note: Urgent');
  assert.strictEqual(noteLabel('a  b'), 'Note: a  b');
});

test('refuses an empty label with a TypeError', () => {
  assert.throws(() => noteLabel(''), TypeError);
});

test('refuses a whitespace-only label with a TypeError', () => {
  assert.throws(() => noteLabel('   '), TypeError);
  assert.throws(() => noteLabel('\n\t'), TypeError);
});

test('refuses a non-string label with a TypeError instead of coercing it', () => {
  assert.throws(() => noteLabel(), TypeError);
  assert.throws(() => noteLabel(undefined), TypeError);
  assert.throws(() => noteLabel(null), TypeError);
  assert.throws(() => noteLabel(42), TypeError);
  assert.throws(() => noteLabel(['x']), TypeError);
});
