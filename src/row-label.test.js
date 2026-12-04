'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { rowLabel } = require('./row-label');

test('returns "Row: " followed by the trimmed label for a non-empty string', () => {
  assert.strictEqual(rowLabel('Apple'), 'Row: Apple');
  assert.strictEqual(rowLabel('  Apple  '), 'Row: Apple');
  assert.strictEqual(rowLabel('\tX\n'), 'Row: X');
  assert.strictEqual(rowLabel('a b'), 'Row: a b');
  assert.strictEqual(rowLabel('0'), 'Row: 0');
});

test('throws a TypeError for an empty or whitespace-only string', () => {
  for (const value of ['', '   ', '\n\t']) {
    assert.throws(() => rowLabel(value), TypeError, `expected TypeError for ${JSON.stringify(value)}`);
  }
});

test('throws a TypeError for a non-string label instead of coercing it', () => {
  for (const value of [null, undefined, 0, 5, {}, [], true]) {
    assert.throws(() => rowLabel(value), TypeError, `expected TypeError for ${String(value)}`);
  }
  assert.throws(() => rowLabel(), TypeError);
});
