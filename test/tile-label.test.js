'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { tileLabel } = require('../src/tile-label.js');

test('prefixes a non-empty label with "Tile: "', () => {
  assert.strictEqual(tileLabel('Kitchen'), 'Tile: Kitchen');
  assert.strictEqual(tileLabel('a'), 'Tile: a');
  assert.strictEqual(tileLabel('0'), 'Tile: 0');
});

test('throws a TypeError for an empty label', () => {
  assert.throws(() => tileLabel(''), TypeError);
});

test('throws a TypeError for a whitespace-only label', () => {
  assert.throws(() => tileLabel('   '), TypeError);
  assert.throws(() => tileLabel('\n\t'), TypeError);
});

test('throws a TypeError for a label that is not a string', () => {
  assert.throws(() => tileLabel(), TypeError);
  for (const value of [undefined, null, 42, ['x']]) {
    assert.throws(() => tileLabel(value), TypeError, `expected TypeError for ${String(value)}`);
  }
});
