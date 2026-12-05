'use strict';

const test = require('node:test');
const assert = require('node:assert');
const { tileLabel } = require('../src/tile-label.js');

const isNonEmptyStringTypeError = (err) =>
  err instanceof TypeError && /non-empty string/.test(err.message);

test('prefixes a non-empty label with "Tile: "', () => {
  assert.strictEqual(tileLabel('Kitchen'), 'Tile: Kitchen');
  assert.strictEqual(tileLabel('a'), 'Tile: a');
  assert.strictEqual(tileLabel('0'), 'Tile: 0');
});

test('prefixes a label that already starts with "Tile: " as given', () => {
  assert.strictEqual(tileLabel('Tile: x'), 'Tile: Tile: x');
});

test('trims surrounding whitespace and keeps inner whitespace', () => {
  assert.strictEqual(tileLabel('  Kitchen  '), 'Tile: Kitchen');
  assert.strictEqual(tileLabel('\tA b\n'), 'Tile: A b');
});

test('throws a TypeError for an empty label', () => {
  assert.throws(() => tileLabel(''), isNonEmptyStringTypeError);
});

test('throws a TypeError for a whitespace-only label', () => {
  assert.throws(() => tileLabel('   '), isNonEmptyStringTypeError);
  assert.throws(() => tileLabel('\n\t'), isNonEmptyStringTypeError);
});

test('throws a TypeError for a missing label', () => {
  assert.throws(() => tileLabel(), isNonEmptyStringTypeError);
});

const nonStringInputs = [
  ['undefined', undefined],
  ['null', null],
  ['0', 0],
  ['42', 42],
  ['true', true],
  ['{}', {}],
  ['[]', []],
  ["['x']", ['x']],
  ["new String('x')", new String('x')],
];

for (const [name, value] of nonStringInputs) {
  test(`throws a TypeError for the non-string label ${name}`, () => {
    assert.throws(() => tileLabel(value), isNonEmptyStringTypeError);
  });
}
