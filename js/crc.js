// A regular script (not a module), so it also works from file://.
// The wrapper keeps helper names private. Shared functions go in DCS.
(function () {
'use strict';
globalThis.DCS ??= {};
// Cyclic Redundancy Check (CRC) using modulo-2 (XOR) division.

/**
 * Check that a value is a non-empty binary string.
 * @param {string} bits
 * @param {string} name Used in the error message.
 */
function assertBinary(bits, name) {
  if (typeof bits !== 'string') {
    throw new TypeError(`${name} must be a string.`);
  }
  if (!/^[01]+$/.test(bits)) {
    throw new Error(`${name} must be non-empty and contain only 0 and 1.`);
  }
}

/**
 * Check the rules for a generator polynomial.
 * @param {string} polynomial
 */
function assertPolynomial(polynomial) {
  assertBinary(polynomial, 'Polynomial');
  if (polynomial.length < 2 || !polynomial.startsWith('1') || !polynomial.endsWith('1')) {
    throw new Error('Polynomial needs at least two bits and must start and end with 1.');
  }
}

/**
 * Purpose: Find the remainder of a modulo-2 division.
 *
 * Input: A binary dividend and a generator polynomial (divisor).
 * Output: The remainder, exactly divisor.length - 1 bits.
 *
 * How it works: Move from left to right. Wherever the current leading bit
 * is 1, XOR the divisor into the bits at that position. The last
 * divisor.length - 1 bits are the remainder.
 *
 * Why it is needed: It is the calculation behind both CRC generation at the
 * sender and CRC checking at the receiver.
 *
 * @param {string} dividend
 * @param {string} divisor
 * @returns {string}
 */
function modulo2Division(dividend, divisor) {
  assertBinary(dividend, 'Dividend');
  assertPolynomial(divisor);

  const degree = divisor.length - 1;
  // A working copy of the bits as numbers.
  const bits = Array.from(dividend, Number);

  for (let i = 0; i + degree < bits.length; i += 1) {
    // A leading 0 means the quotient bit is 0, so nothing changes.
    if (bits[i] === 1) {
      for (let j = 0; j < divisor.length; j += 1) {
        // XOR is subtraction without borrowing.
        bits[i + j] ^= Number(divisor[j]);
      }
    }
  }

  // Keep leading zeros. A very short dividend is padded on the left.
  return bits.slice(-degree).join('').padStart(degree, '0');
}

/**
 * Purpose: Calculate the CRC check bits for some data.
 *
 * Input: Binary data and a generator polynomial.
 * Output: The CRC remainder (polynomial.length - 1 bits).
 *
 * How it works: Add as many 0s as the polynomial degree to the data, then
 * return the remainder of the modulo-2 division.
 *
 * Why it is needed: The receiver uses these bits to detect transmission errors.
 *
 * @param {string} data
 * @param {string} polynomial
 * @returns {string}
 */
function generateCRC(data, polynomial) {
  assertBinary(data, 'Data');
  assertPolynomial(polynomial);

  // Zero padding reserves room for the check bits.
  const padded = data + '0'.repeat(polynomial.length - 1);
  return modulo2Division(padded, polynomial);
}

/**
 * Purpose: Build the codeword that is actually transmitted.
 *
 * Input: Binary data and a generator polynomial.
 * Output: The data followed by its CRC remainder.
 *
 * How it works: Calls generateCRC and joins the result to the data.
 *
 * Why it is needed: The finished codeword divides evenly by the polynomial,
 * which gives the receiver a simple test.
 *
 * @param {string} data
 * @param {string} polynomial
 * @returns {string}
 */
function appendCRC(data, polynomial) {
  return data + generateCRC(data, polynomial);
}

/**
 * Purpose: Check a received codeword for errors.
 *
 * Input: A binary codeword and the same generator polynomial.
 * Output: true if the remainder is all zeros, otherwise false.
 *
 * How it works: Divides the codeword by the polynomial, without adding zeros.
 *
 * Why it is needed: A non-zero remainder shows that bits changed on the way.
 * A zero remainder means no error was detected, not that none can exist.
 *
 * @param {string} codeword
 * @param {string} polynomial
 * @returns {boolean}
 */
function verifyCRC(codeword, polynomial) {
  assertBinary(codeword, 'Codeword');
  assertPolynomial(polynomial);

  // A real codeword has at least one data bit plus the check bits.
  if (codeword.length < polynomial.length) {
    return false;
  }
  return !modulo2Division(codeword, polynomial).includes('1');
}

Object.assign(globalThis.DCS, { modulo2Division, generateCRC, appendCRC, verifyCRC });
}());
