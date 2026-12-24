// A regular script (not a module), so it also works from file://.
// The wrapper keeps helper names private. Shared functions go in DCS.
(function () {
'use strict';
globalThis.DCS ??= {};
// HDLC-style bit stuffing and de-stuffing.

/**
 * Check that a value is a non-empty binary string.
 * @param {string} bits
 */
function assertBinary(bits) {
  if (typeof bits !== 'string') {
    throw new TypeError('Binary input must be a string.');
  }
  if (!/^[01]+$/.test(bits)) {
    throw new Error('Binary input must be non-empty and contain only 0 and 1.');
  }
}

/**
 * Purpose: Insert a 0 after every five consecutive 1s.
 *
 * Input: A non-empty binary string.
 * Output: The stuffed binary string.
 *
 * How it works: Count consecutive 1s while copying bits. When the count
 * reaches five, add a 0 and start counting again.
 *
 * Why it is needed: HDLC marks frame boundaries with the flag 01111110.
 * Stuffing stops the data itself from looking like that flag.
 *
 * @param {string} binary
 * @returns {string}
 */
function bitStuffing(binary) {
  assertBinary(binary);

  let result = '';
  let ones = 0;

  for (const bit of binary) {
    result += bit;
    ones = bit === '1' ? ones + 1 : 0;

    // Five 1s in a row: insert the extra 0 now.
    if (ones === 5) {
      result += '0';
      ones = 0;
    }
  }
  return result;
}

/**
 * Purpose: Remove the 0s that bit stuffing inserted.
 *
 * Input: A stuffed binary string (without any CRC bits).
 * Output: The original binary string.
 *
 * How it works: Count consecutive 1s. The bit after five 1s must be a
 * stuffed 0, so it is checked and skipped.
 *
 * Why it is needed: The receiver must recover exactly the original data.
 * A sequence that the sender could never produce is rejected.
 *
 * @param {string} stuffedBinary
 * @returns {string}
 */
function bitDestuffing(stuffedBinary) {
  assertBinary(stuffedBinary);

  let result = '';
  let ones = 0;

  for (let i = 0; i < stuffedBinary.length; i += 1) {
    const bit = stuffedBinary[i];
    result += bit;
    ones = bit === '1' ? ones + 1 : 0;

    if (ones === 5) {
      // The next bit must exist and must be 0.
      if (stuffedBinary[i + 1] !== '0') {
        throw new Error('Malformed stuffed data: five 1s must be followed by 0.');
      }
      i += 1; // Skip the stuffed 0.
      ones = 0;
    }
  }
  return result;
}

Object.assign(globalThis.DCS, { bitStuffing, bitDestuffing });
}());
