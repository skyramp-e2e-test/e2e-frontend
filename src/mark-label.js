'use strict';

/** Returns "Mark: <label>" for a non-empty label; throws on an empty one. */
function markLabel(label) {
  if (typeof label !== 'string' || label.trim() === '') throw new TypeError('markLabel: label must be a non-empty string');
  return `Mark: ${label.trim()}`;
}

module.exports = { markLabel };
