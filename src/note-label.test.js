'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { noteLabel } = require('./note-label');

test('prefixes a non-empty label with "Note: " and keeps its inner text', () => {
  assert.equal(noteLabel('Urgent'), 'Note: Urgent');
  assert.equal(noteLabel('x'), 'Note: x');
  assert.equal(noteLabel('a  b'), 'Note: a  b');
});

test('trims leading and trailing whitespace around the label', () => {
  assert.equal(noteLabel('  Urgent  '), 'Note: Urgent');
  assert.equal(noteLabel('\tUrgent\n'), 'Note: Urgent');
});

test('refuses an empty label with a TypeError', () => {
  assert.throws(() => noteLabel(''), TypeError);
});

test('refuses a whitespace-only label with a TypeError', () => {
  assert.throws(() => noteLabel('   '), TypeError);
  assert.throws(() => noteLabel('\t\n'), TypeError);
});

test('refuses a label that is not a string with a TypeError', () => {
  assert.throws(() => noteLabel(), TypeError);
  assert.throws(() => noteLabel(undefined), TypeError);
  assert.throws(() => noteLabel(null), TypeError);
  assert.throws(() => noteLabel(0), TypeError);
  assert.throws(() => noteLabel(42), TypeError);
  assert.throws(() => noteLabel({}), TypeError);
  assert.throws(() => noteLabel(['a']), TypeError);
  assert.throws(() => noteLabel(true), TypeError);
});
