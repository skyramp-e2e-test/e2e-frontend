'use strict';

/** Returns "Row: <label>" for a non-empty label; throws on an empty one. */
function rowLabel(label) {
  if (typeof label !== 'string' || label.trim() === '') throw new TypeError('rowLabel: label must be a non-empty string');
  return `Row: ${label.trim()}`;
}

module.exports = { rowLabel };
