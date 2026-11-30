/**
 * Words for an item count: formatCount(0) → "No items", formatCount(1) → "1 item", formatCount(1234) → "1,234 items".
 * A count that is not a whole number of 0 or more reads "unavailable".
 */
function formatCount(n) {
  if (!Number.isInteger(n) || n < 0) return 'unavailable';
  if (n === 0) return 'No items';
  if (n === 1) return '1 item';
  return `${n.toLocaleString('en-US')} items`;
}

if (typeof module !== 'undefined' && module.exports) module.exports = { formatCount };
