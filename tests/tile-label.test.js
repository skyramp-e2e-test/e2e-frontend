'use strict';

const test = require('node:test');
const assert = require('node:assert');

const { tileLabel } = require('../src/tile-label.js');

const NON_EMPTY_MESSAGE = 'tileLabel: label must be a non-empty string';

test('returns "Tile: " followed by a non-empty label', () => {
  assert.strictEqual(tileLabel('Kitchen'), 'Tile: Kitchen');
  assert.strictEqual(tileLabel('x'), 'Tile: x');
  assert.strictEqual(tileLabel('0'), 'Tile: 0');
  assert.strictEqual(tileLabel('é😀'), 'Tile: é😀');
});

test('trims surrounding whitespace and keeps inner whitespace', () => {
  assert.strictEqual(tileLabel('  Kitchen  '), 'Tile: Kitchen');
  assert.strictEqual(tileLabel('\tA\n'), 'Tile: A');
  assert.strictEqual(tileLabel('a  b'), 'Tile: a  b');
});

test('throws a TypeError for an empty or whitespace-only label', () => {
  for (const value of ['', '   ', '\n\t', ' ']) {
    assert.throws(() => tileLabel(value), (err) => {
      assert.ok(err instanceof TypeError, `expected TypeError for ${JSON.stringify(value)}`);
      assert.match(err.message, /non-empty string/);
      return true;
    });
  }
});

test('throws a TypeError for a non-string label instead of stringifying it', () => {
  assert.throws(() => tileLabel(), { name: 'TypeError', message: NON_EMPTY_MESSAGE });
  for (const value of [undefined, null, 0, 42, {}, ['a'], true]) {
    assert.throws(() => tileLabel(value), { name: 'TypeError', message: NON_EMPTY_MESSAGE }, `no TypeError for ${String(value)}`);
  }
});
