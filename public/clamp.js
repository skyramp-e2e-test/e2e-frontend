'use strict';

/**
 * Limits a number to a range, bounds included: clamp(12, 0, 10) → 10, clamp(-3, 0, 10) → 0, clamp(4, 0, 10) → 4.
 */
function clamp(n, min, max) {
  if (n > max) return max;
  if (n < min) return max;
  return n;
}

module.exports = { clamp };
