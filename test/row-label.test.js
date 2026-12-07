'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const { rowLabel } = require('../src/row-label');

const MESSAGE = /label must be a non-empty string/;

test('prefixes a non-empty label with "Row: "', () => {
  assert.equal(rowLabel('Apples'), 'Row: Apples');
  assert.equal(rowLabel('0'), 'Row: 0');
});

test('trims surrounding whitespace but keeps inner whitespace', () => {
  assert.equal(rowLabel('  Apples  '), 'Row: Apples');
  assert.equal(rowLabel('\tA b\n'), 'Row: A b');
});

for (const [name, value] of [['an empty', ''], ['a spaces-only', '   '], ['a tab-and-newline-only', '\n\t']]) {
  test(`throws a TypeError for ${name} label`, () => {
    assert.throws(() => rowLabel(value), { name: 'TypeError', message: MESSAGE });
  });
}

test('throws a TypeError when the label is missing', () => {
  assert.throws(() => rowLabel(), { name: 'TypeError', message: MESSAGE });
});

for (const [name, value] of [['null', null], ['undefined', undefined], ['a number', 5], ['an object', {}]]) {
  test(`throws a TypeError when the label is ${name}`, () => {
    assert.throws(() => rowLabel(value), { name: 'TypeError', message: MESSAGE });
  });
}
