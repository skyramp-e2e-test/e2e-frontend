'use strict';

const test = require('node:test');
const assert = require('node:assert');

const tileLabelModule = require('../src/tile-label');
const { tileLabel } = tileLabelModule;

test('exports tileLabel as a function', () => {
  assert.strictEqual(typeof tileLabelModule, 'object');
  assert.strictEqual(typeof tileLabelModule.tileLabel, 'function');
});

test('prefixes a non-empty label with "Tile: "', () => {
  assert.strictEqual(tileLabel('Kitchen'), 'Tile: Kitchen');
  assert.strictEqual(tileLabel('x'), 'Tile: x');
});

test('trims surrounding whitespace and keeps interior whitespace', () => {
  assert.strictEqual(tileLabel('  Kitchen  '), 'Tile: Kitchen');
  assert.strictEqual(tileLabel('\tA  B\n'), 'Tile: A  B');
});

test('throws a TypeError for an empty label', () => {
  assert.throws(() => tileLabel(''), TypeError);
});

test('throws the same TypeError for a whitespace-only label', () => {
  assert.throws(() => tileLabel('   '), TypeError);
  assert.throws(() => tileLabel('\n\t'), TypeError);
});

test('throws a TypeError for a non-string label instead of converting it', () => {
  const nonStrings = [null, undefined, 42, 0, true, {}, ['a']];
  for (const value of nonStrings) {
    assert.throws(() => tileLabel(value), TypeError, `expected TypeError for ${String(value)}`);
  }
  assert.throws(() => tileLabel(), TypeError);
});
