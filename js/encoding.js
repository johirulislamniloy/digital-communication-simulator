// A regular script (not a module), so it also works from file://.
// The wrapper keeps helper names private. Shared functions go in DCS.
(function () {
'use strict';
globalThis.DCS ??= {};
/**
 * Digital signal encoding (CSE 312, Signal Module).
 * Levels are -1, 0 or +1. Every bit lasts exactly one time unit.
 */

const BIT_DURATION = 1;

// Segment helpers. `i` is the bit position, so bit i covers time i to i + 1.
const fullBit = (i, level) => [{ start: i, end: i + 1, level }];
const halfBits = (i, first, second) => [
  { start: i, end: i + 0.5, level: first },
  { start: i + 0.5, end: i + 1, level: second },
];

/*
 * Each encoder has an initial level and a factory. The factory returns a new
 * function for every message, so remembered state never leaks between calls.
 */
const ENCODERS = {
  // The level depends only on the current bit.
  'NRZ-L': {
    initialLevel: 1,
    create: () => (bit, i) => fullBit(i, bit === '1' ? 1 : -1),
  },

  // Previous-level tracking: a 1 flips the level, a 0 keeps it.
  'NRZ-I': {
    initialLevel: 1,
    create: () => {
      let level = 1;
      return (bit, i) => {
        if (bit === '1') level = -level;
        return fullBit(i, level);
      };
    },
  },

  // Midpoint transition: 1 goes high to low, 0 goes low to high.
  Manchester: {
    initialLevel: 1,
    create: () => (bit, i) =>
      bit === '1' ? halfBits(i, 1, -1) : halfBits(i, -1, 1),
  },

  // A 0 flips at the start of the bit. Every bit flips again at the midpoint.
  'Differential Manchester': {
    initialLevel: 1,
    create: () => {
      let previous = 1; // level at the end of the previous bit
      return (bit, i) => {
        const first = bit === '0' ? -previous : previous;
        previous = -first; // the midpoint transition
        return halfBits(i, first, previous);
      };
    },
  },

  // Alternating bipolar polarity: each 1 is opposite to the last pulse.
  AMI: {
    initialLevel: 0,
    create: () => {
      let pulse = -1; // so that the first pulse is +1
      return (bit, i) => {
        if (bit === '0') return fullBit(i, 0);
        pulse = -pulse;
        return fullBit(i, pulse);
      };
    },
  },

  // Same idea as AMI, but the pulses carry the 0 bits.
  Pseudoternary: {
    initialLevel: 0,
    create: () => {
      let pulse = -1;
      return (bit, i) => {
        if (bit === '1') return fullBit(i, 0);
        pulse = -pulse;
        return fullBit(i, pulse);
      };
    },
  },
};

/**
 * Encode a binary string as a digital signal.
 *
 * Purpose: turn data bits into the voltage levels sent on the line.
 * Input: `bits`, a non-empty string of '0' and '1' (no spaces);
 *        `method`, one of "NRZ-L", "NRZ-I", "Manchester",
 *        "Differential Manchester", "AMI", "Pseudoternary".
 * Output: { method, initialLevel, bitDuration, bitCount,
 *           segments: [{ start, end, level }] }.
 * How it works: picks the encoder for the method and feeds it one bit at a
 *        time, collecting one or two segments per bit.
 * Why it is needed: the renderer and the receiver work only from this object.
 *
 * @param {string} bits
 * @param {string} method
 * @returns {{method: string, initialLevel: number, bitDuration: number,
 *   bitCount: number, segments: {start: number, end: number, level: number}[]}}
 * @throws {TypeError} if `bits` is not a valid binary string
 * @throws {RangeError} if `method` is not supported
 */
function encodeSignal(bits, method) {
  if (typeof bits !== 'string' || !/^[01]+$/.test(bits)) {
    throw new TypeError('bits must be a non-empty string containing only 0 and 1');
  }
  // Object.hasOwn rejects inherited names such as "toString".
  if (!Object.hasOwn(ENCODERS, method)) {
    throw new RangeError(`Unsupported encoding method: ${String(method)}`);
  }

  const { initialLevel, create } = ENCODERS[method];
  const encodeBit = create();
  const segments = [];
  for (let i = 0; i < bits.length; i += 1) {
    segments.push(...encodeBit(bits[i], i));
  }

  return {
    method,
    initialLevel,
    bitDuration: BIT_DURATION,
    bitCount: bits.length,
    segments,
  };
}

Object.assign(globalThis.DCS, { encodeSignal });
}());
