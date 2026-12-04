'use strict';

/** Returns "Item: <label>" for a non-empty label; throws on an empty one. */
function itemLabel(label) {
  if (typeof label !== 'string' || label.trim() === '') throw new TypeError('itemLabel: label must be a non-empty string');
  return `Item: ${label.trim()}`;
}

module.exports = { itemLabel };
