'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { tileLabel } = require('../src/tile-label.js');

test('prefixes a non-empty label with "Tile: "', () => {
  assert.strictEqual(tileLabel('Kitchen'), 'Tile: Kitchen');
  assert.strictEqual(tileLabel('a b'), 'Tile: a b');
  assert.strictEqual(tileLabel('x'), 'Tile: x');
  assert.strictEqual(tileLabel('Ünïcode 🎉'), 'Tile: Ünïcode 🎉');
});

test('trims surrounding whitespace before prefixing', () => {
  assert.strictEqual(tileLabel('  Kitchen  '), 'Tile: Kitchen');
  assert.strictEqual(tileLabel('\tA\n'), 'Tile: A');
});

test('throws a TypeError for an empty or whitespace-only label', () => {
  for (const value of ['', '   ', '\n\t', ' ']) {
    assert.throws(() => tileLabel(value), { name: 'TypeError' }, `label ${JSON.stringify(value)}`);
  }
});

test('throws a TypeError for a label that is not a string', () => {
  for (const value of [null, undefined, 42, ['a'], {}, true]) {
    assert.throws(() => tileLabel(value), { name: 'TypeError' }, `label ${String(value)}`);
  }
  assert.throws(() => tileLabel(), { name: 'TypeError' });
});
