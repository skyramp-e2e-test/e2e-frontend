'use strict';

/** Formats an item count for display: 0 → "No items", 1 → "1 item", 12 → "12 items". */
function formatCount(n) {
  if (!Number.isInteger(n) || n < 0) throw new RangeError('formatCount: n must be a whole number, 0 or more');
  if (n === 0) return 'No items';
  return n === 1 ? '1 item' : `${n} items`;
}

module.exports = { formatCount };
