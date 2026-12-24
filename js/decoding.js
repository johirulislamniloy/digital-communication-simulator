// A regular script (not a module), so it also works from file://.
// The wrapper keeps helper names private. Shared functions go in DCS.
(function () {
'use strict';
globalThis.DCS ??= {};
const { binaryToText, bitDestuffing, verifyCRC } = globalThis.DCS; // from earlier scripts
/**
 * Receiver Module: signal decoding and message recovery.
 */

const DEFAULT_POLYNOMIAL = '11011';
// Tolerance for comparing times stored as floating-point numbers.
const EPSILON = 1e-9;

const near = (a, b) => Math.abs(a - b) < EPSILON;

function fail(message) {
  throw new Error(`Receiver error: ${message}`);
}

/*
 * NRZ-L: the level itself carries the bit.
 */
function decodeNrzL(bits) {
  return bits.map(([level]) => (level === 1 ? '1' : '0')).join('');
}

/*
 * NRZ-I: the bit is carried by the change between neighbouring bit levels.
 * A change means 1 and no change means 0. The first bit is compared
 * with the initial level.
 */
function decodeNrzI(bits, initialLevel) {
  let previous = initialLevel;
  return bits.map(([level]) => {
    const bit = level !== previous ? '1' : '0';
    previous = level;
    return bit;
  }).join('');
}

/*
 * Manchester: the direction of the midpoint transition carries the bit.
 * High-to-low is 1 and low-to-high is 0 (the convention of this project).
 */
function decodeManchester(bits) {
  return bits.map(([first]) => (first === 1 ? '1' : '0')).join('');
}

/*
 * Differential Manchester: the midpoint transition only provides timing.
 * The bit depends on the boundary: a transition from the end of the
 * previous bit means 0, and no transition means 1.
 */
function decodeDifferentialManchester(bits, initialLevel) {
  let previousEnd = initialLevel;
  return bits.map(([first, second]) => {
    const bit = first !== previousEnd ? '0' : '1';
    previousEnd = second;
    return bit;
  }).join('');
}

/*
 * AMI and Pseudoternary: nonzero pulses must alternate, starting with +1.
 * Two pulses with the same polarity in a row show that the signal is damaged.
 * The two methods differ only in which bit a pulse stands for.
 */
function decodeBipolar(bits, pulseBit, zeroBit) {
  let expected = 1;
  return bits.map(([level], index) => {
    if (level === 0) return zeroBit;
    if (level !== expected) {
      fail(`invalid bipolar polarity at bit ${index}: expected ${expected}, got ${level}.`);
    }
    expected = -expected;
    return pulseBit;
  }).join('');
}

// Rules and decoder for each supported method.
// AMI and Pseudoternary also accept 0: the encoder reports an idle (zero) line
// before the first bit, and their decoders do not use the initial level.
const METHODS = new Map([
  ['NRZ-L', { parts: 1, levels: [-1, 1], initial: [-1, 1], decode: decodeNrzL }],
  ['NRZ-I', { parts: 1, levels: [-1, 1], initial: [1], decode: decodeNrzI }],
  ['Manchester', { parts: 2, levels: [-1, 1], initial: [-1, 1], decode: decodeManchester }],
  ['Differential Manchester', { parts: 2, levels: [-1, 1], initial: [1], decode: decodeDifferentialManchester }],
  ['AMI', { parts: 1, levels: [-1, 0, 1], initial: [-1, 0, 1], decode: (bits) => decodeBipolar(bits, '1', '0') }],
  ['Pseudoternary', { parts: 1, levels: [-1, 0, 1], initial: [-1, 0, 1], decode: (bits) => decodeBipolar(bits, '0', '1') }],
]);

/*
 * Check the whole signal and group its levels bit by bit.
 * Each segment must sit exactly in its expected slot. This one check covers
 * ordering, gaps, overlaps, missing segments, duration and boundaries.
 */
function readBitLevels(signal) {
  if (signal === null || typeof signal !== 'object') fail('signal object is missing.');
  const rules = METHODS.get(signal.method);
  if (!rules) fail(`unsupported method "${signal.method}".`);
  const { bitCount, bitDuration, initialLevel, segments } = signal;
  if (!Number.isInteger(bitCount) || bitCount <= 0) fail('bitCount must be a positive integer.');
  if (bitDuration !== 1) fail('bitDuration must equal 1.');
  if (!rules.initial.includes(initialLevel)) fail(`invalid initialLevel for ${signal.method}.`);
  if (!Array.isArray(segments) || segments.length === 0) fail('segments must be a nonempty array.');
  if (segments.length !== bitCount * rules.parts) {
    fail(`expected ${bitCount * rules.parts} segments, got ${segments.length} (missing or extra segment).`);
  }

  const width = 1 / rules.parts;
  const bits = [];
  for (let i = 0; i < segments.length; i += 1) {
    const segment = segments[i];
    if (segment === null || typeof segment !== 'object') fail(`segment ${i} is missing.`);
    const { start, end, level } = segment;
    if (!Number.isFinite(start) || !Number.isFinite(end)) fail(`segment ${i} has an invalid start or end.`);
    if (end - start <= EPSILON) fail(`segment ${i} must have a positive duration.`);
    if (!near(start, i * width) || !near(end, (i + 1) * width)) {
      fail(`segment ${i} has wrong boundaries (gap, overlap, wrong order or wrong duration).`);
    }
    if (!rules.levels.includes(level)) fail(`segment ${i} has an invalid amplitude level.`);
    if (i % rules.parts === 0) bits.push([level]);
    else bits[bits.length - 1].push(level);
  }

  // Both Manchester methods must change level in the middle of every bit.
  if (rules.parts === 2) {
    const bad = bits.findIndex(([first, second]) => first === second);
    if (bad !== -1) fail(`missing midpoint transition in bit ${bad}.`);
  }
  return { rules, bits };
}

/**
 * Purpose: turn a line-coded signal back into bits.
 *
 * Input: a signal object with method, initialLevel, bitDuration,
 * bitCount and segments.
 *
 * Output: a binary string such as "1010".
 *
 * How it works: the signal is validated, its levels are grouped by bit
 * interval, and the rule of the selected method is applied.
 *
 * Why it is needed: the receiver only has the signal, not the sender's data.
 *
 * @param {object} signal
 * @returns {string}
 * @throws {Error} if the signal is malformed.
 */
function decodeSignal(signal) {
  const { rules, bits } = readBitLevels(signal);
  return rules.decode(bits, signal.initialLevel);
}

const isBinary = (value) => typeof value === 'string' && /^[01]*$/.test(value);

/*
 * Stop on bad bytes before converting to text. This guarantees strict UTF-8
 * checking even if the conversion helper would replace bad characters.
 */
function assertValidUtf8(binary) {
  if (binary.length % 8 !== 0) fail('data is not byte aligned.');
  const bytes = Uint8Array.from(binary.match(/.{8}/g) ?? [], (byte) => parseInt(byte, 2));
  try {
    new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    fail('data is not valid UTF-8.');
  }
}

/**
 * Purpose: run the complete receiver process.
 *
 * Input: a signal object and a CRC generator polynomial (default "11011").
 *
 * Output: an object with decodedCodeword, crcPassed, stuffedData,
 * destuffedBinary, recoveredMessage and success.
 *
 * How it works: decode, verify CRC, remove the CRC bits, de-stuff,
 * check UTF-8 and convert to text. CRC is checked first because damaged
 * data must not be processed further.
 *
 * Why it is needed: it gives the user interface one function to call.
 * CRC only detects errors. It does not correct them, and a passed check
 * does not guarantee that no error happened.
 *
 * @param {object} signal
 * @param {string} [polynomial]
 * @returns {object}
 * @throws {Error} if the signal, polynomial, CRC or data is invalid.
 */
function recoverMessage(signal, polynomial = DEFAULT_POLYNOMIAL) {
  if (!isBinary(polynomial) || polynomial.length < 2 || polynomial[0] !== '1') {
    fail('polynomial must be a binary string of at least 2 bits that starts with 1.');
  }
  const decodedCodeword = decodeSignal(signal);
  const crcLength = polynomial.length - 1;
  if (decodedCodeword.length <= crcLength) fail('codeword is too short to hold data and CRC.');

  // Only an explicit true counts as a pass.
  if (verifyCRC(decodedCodeword, polynomial) !== true) {
    fail('CRC verification failed. The message was rejected.');
  }

  // The CRC remainder is at the end and is one bit shorter than the polynomial.
  const stuffedData = decodedCodeword.slice(0, -crcLength);

  // Remove the extra bits that the sender inserted before adding the CRC.
  const destuffedBinary = bitDestuffing(stuffedData);
  if (!isBinary(destuffedBinary)) fail('bitDestuffing did not return a binary string.');

  assertValidUtf8(destuffedBinary);
  const recoveredMessage = binaryToText(destuffedBinary);

  return {
    decodedCodeword,
    crcPassed: true,
    stuffedData,
    destuffedBinary,
    recoveredMessage,
    success: true,
  };
}

Object.assign(globalThis.DCS, { decodeSignal, recoverMessage });
}());
