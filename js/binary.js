// A regular script (not a module), so it also works from file://.
// The wrapper keeps helper names private. Shared functions go in DCS.
(function () {
'use strict';
globalThis.DCS ??= {};
// Conversion between text and binary strings (UTF-8).

/**
 * Check that a value is a non-empty string of whole bytes.
 * @param {string} binary
 */
function assertByteString(binary) {
  if (typeof binary !== 'string') {
    throw new TypeError('Binary input must be a string.');
  }
  if (!/^[01]+$/.test(binary)) {
    throw new Error('Binary input must be non-empty and contain only 0 and 1.');
  }
  if (binary.length % 8 !== 0) {
    throw new Error('Binary length must be a multiple of 8.');
  }
}

/**
 * Purpose: Convert text into the bits that will be transmitted.
 *
 * Input: A non-empty string (any language).
 * Output: A continuous string of "0" and "1", 8 bits per UTF-8 byte.
 *
 * How it works: TextEncoder turns the text into UTF-8 bytes, and each
 * byte is written as eight binary digits.
 *
 * Why it is needed: A communication channel carries bits, not characters.
 * Sender and receiver must agree on one encoding, here UTF-8.
 *
 * @param {string} text
 * @returns {string}
 */
function textToBinary(text) {
  if (typeof text !== 'string') {
    throw new TypeError('Text input must be a string.');
  }
  if (text.length === 0) {
    throw new Error('Text input must not be empty.');
  }
  // A lone surrogate is half of a character. TextEncoder would silently
  // replace it, so the receiver would get different text. Reject it instead.
  if (/\p{Surrogate}/u.test(text)) {
    throw new Error('Text input contains an unpaired surrogate character.');
  }

  // One character may need 1 to 4 bytes. English letters use 1 byte,
  // Bangla letters use 3 bytes.
  const bytes = new TextEncoder().encode(text);

  // padStart keeps the leading zeros: 65 becomes "01000001", not "1000001".
  return Array.from(bytes, (byte) => byte.toString(2).padStart(8, '0')).join('');
}

/**
 * Purpose: Convert received bits back into text.
 *
 * Input: A non-empty binary string whose length is a multiple of 8.
 * Output: The decoded text.
 *
 * How it works: The string is cut into groups of 8 bits, each group becomes
 * a byte, and TextDecoder reads the bytes as UTF-8.
 *
 * Why it is needed: It reverses textToBinary at the receiving end.
 * Invalid UTF-8 is reported as an error instead of being shown as
 * wrong characters.
 *
 * @param {string} binary
 * @returns {string}
 */
function binaryToText(binary) {
  assertByteString(binary);

  const bytes = new Uint8Array(binary.length / 8);
  for (let i = 0; i < bytes.length; i += 1) {
    bytes[i] = parseInt(binary.slice(i * 8, i * 8 + 8), 2);
  }

  // fatal: throw on malformed UTF-8.
  // ignoreBOM: keep a leading U+FEFF character instead of removing it.
  return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
}

/**
 * Purpose: Make a binary string easier to read.
 *
 * Input: A non-empty binary string whose length is a multiple of 8.
 * Output: The same bits with one space between bytes.
 *
 * How it works: The string is split into groups of 8 and joined with spaces.
 *
 * Why it is needed: It helps students inspect each transmitted byte.
 * Use it for display only, never as input to the other algorithms.
 *
 * @param {string} binary
 * @returns {string}
 */
function formatBinaryBytes(binary) {
  assertByteString(binary);
  return binary.match(/.{8}/g).join(' ');
}

Object.assign(globalThis.DCS, { textToBinary, binaryToText, formatBinaryBytes });
}());
