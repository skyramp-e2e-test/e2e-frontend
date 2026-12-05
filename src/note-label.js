'use strict';

/** Returns "Note: <label>" for a non-empty label; throws on an empty one. */
function noteLabel(label) {
  if (typeof label !== 'string' || label.trim() === '') throw new TypeError('noteLabel: label must be a non-empty string');
  return `Note: ${label.trim()}`;
}

module.exports = { noteLabel };
