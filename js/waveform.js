// A regular script (not a module), so it also works from file://.
// The wrapper keeps helper names private. Shared functions go in DCS.
(function () {
'use strict';
globalThis.DCS ??= {};
/**
 * Canvas renderer for the signal object made by encodeSignal().
 * It only draws segments. It never encodes or decodes bits.
 */

const BIT_WIDTH = 48; // CSS pixels per bit, never compressed
const HEIGHT = 220;
const LEFT = 48; // room for the amplitude labels
const RIGHT = 24;
const LEVEL_Y = { 1: 50, 0: 105, '-1': 160 };
const AXIS_Y = 188;
const COLORS = { bg: '#0d1a33', grid: '#2b4470', axis: '#b8c7e0', wave: '#22d3ee' };

// One state record per canvas, so event listeners are added only once.
const states = new WeakMap();

/**
 * Draw the waveform of a signal on a canvas.
 *
 * Purpose: show the encoded signal as a digital square wave.
 * Input: `signal`, the object returned by encodeSignal(); `canvas`, an HTML
 *        canvas, ideally the only child of its own wrapper element.
 * Output: nothing. The canvas is drawn, and the wrapper scrolls sideways.
 * How it works: the canvas is only as wide as the visible wrapper. A spacer
 *        element gives the scrollbar the full waveform width, and each scroll
 *        redraws the visible part. This avoids the browser's canvas size limit.
 * Why it is needed: long messages stay readable and the amplitude axis stays
 *        in view while scrolling.
 *
 * @param {{method: string, initialLevel: number, bitCount: number,
 *   segments: {start: number, end: number, level: number}[]}} signal
 * @param {HTMLCanvasElement} canvas
 * @returns {void}
 */
function renderWaveform(signal, canvas) {
  if (!signal || !Array.isArray(signal.segments) || !Number.isInteger(signal.bitCount)) {
    throw new TypeError('signal must be an object returned by encodeSignal()');
  }
  if (!canvas || typeof canvas.getContext !== 'function') {
    throw new TypeError('canvas must be an HTML canvas element');
  }

  let state = states.get(canvas);
  if (!state) {
    state = createState(canvas);
    states.set(canvas, state);
  }
  state.signal = signal;

  if (state.box) {
    state.spacer.style.width = `${totalWidth(signal)}px`;
    state.box.scrollLeft = 0; // a new signal starts at the beginning
  }
  draw(canvas, state);
}

const totalWidth = (signal) => LEFT + signal.bitCount * BIT_WIDTH + RIGHT;

/** Prepare the scrolling wrapper and the redraw listeners. */
function createState(canvas) {
  const box = canvas.parentElement;
  if (!box) return { box: null }; // no wrapper: draw at full width

  const spacer = canvas.ownerDocument.createElement('div');
  spacer.style.height = `${HEIGHT}px`;
  box.append(spacer);
  Object.assign(box.style, {
    position: 'relative', overflowX: 'auto', overflowY: 'hidden',
    minWidth: '0', maxWidth: '100%',
  });
  Object.assign(canvas.style, { position: 'absolute', top: '0', display: 'block' });

  const state = { box, spacer };
  const redraw = () => draw(canvas, state);
  box.addEventListener('scroll', redraw, { passive: true });
  // Window resize also fires on browser zoom, which changes the pixel ratio.
  globalThis.addEventListener?.('resize', redraw);
  if (globalThis.ResizeObserver) new ResizeObserver(redraw).observe(box);
  return state;
}

/** Paint the currently visible part of the waveform. */
function draw(canvas, state) {
  const { signal, box } = state;
  const total = totalWidth(signal);
  const width = box ? Math.min(total, box.clientWidth || 600) : total;
  const scroll = box ? box.scrollLeft : 0;

  // High-DPI: more backing pixels than CSS pixels, then scale the drawing.
  const ratio = globalThis.devicePixelRatio || 1;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(HEIGHT * ratio);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${HEIGHT}px`;
  canvas.style.left = `${scroll}px`; // keep the canvas inside the visible area

  const ctx = canvas.getContext('2d');
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.fillStyle = COLORS.bg;
  ctx.fillRect(0, 0, width, HEIGHT);
  ctx.font = '12px system-ui, sans-serif';
  ctx.textBaseline = 'middle';

  // Time to pixel: each time unit is one bit wide, shifted by the scroll.
  const toX = (time) => LEFT + time * BIT_WIDTH - scroll;
  // Amplitude to pixel: canvas y grows downward, so +1 has the smallest y.
  const toY = (level) => LEVEL_Y[level];

  const line = (x1, y1, x2, y2) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };

  // Amplitude levels and their labels (fixed while scrolling).
  ctx.lineWidth = 1;
  ctx.strokeStyle = COLORS.grid;
  ctx.fillStyle = COLORS.axis;
  ctx.textAlign = 'right';
  for (const level of [1, 0, -1]) {
    line(LEFT, toY(level), width, toY(level));
    ctx.fillText(level > 0 ? '+1' : String(level), LEFT - 10, toY(level));
  }
  ctx.strokeStyle = COLORS.axis;
  line(LEFT, 24, LEFT, AXIS_Y); // vertical axis
  line(LEFT, AXIS_Y, width, AXIS_Y); // time axis
  ctx.textAlign = 'left';
  ctx.fillText('Amplitude', 4, 12);

  // Everything that scrolls is clipped to the plot area.
  ctx.save();
  ctx.beginPath();
  ctx.rect(LEFT - 1, 0, width - LEFT + 1, HEIGHT);
  ctx.clip();
  ctx.textAlign = 'center';

  // Bit boundaries, time values and numbered intervals (visible ones only).
  const first = Math.max(0, Math.floor((scroll - LEFT) / BIT_WIDTH));
  const last = Math.min(signal.bitCount, Math.ceil((scroll + width) / BIT_WIDTH));
  ctx.strokeStyle = COLORS.grid;
  ctx.setLineDash([3, 4]);
  for (let i = first; i <= last; i += 1) line(toX(i), 24, toX(i), AXIS_Y);
  ctx.setLineDash([]);
  for (let i = first; i <= last; i += 1) {
    if (i < signal.bitCount) ctx.fillText(`b${i + 1}`, toX(i + 0.5), 24);
  }

  // The square wave: a vertical line on each level change, then a horizontal one.
  ctx.strokeStyle = COLORS.wave;
  ctx.lineWidth = 3;
  ctx.lineCap = 'square';
  let previous = signal.initialLevel;
  for (const { start, end, level } of signal.segments) {
    const x1 = toX(start);
    const x2 = toX(end);
    if (x2 >= 0 && x1 <= width) {
      if (level !== previous) line(x1, toY(previous), x1, toY(level));
      line(x1, toY(level), x2, toY(level));
    }
    previous = level;
  }
  ctx.restore();

  // Time values are drawn outside the clip, so the "0" is not cut in half.
  ctx.fillStyle = COLORS.axis;
  ctx.textAlign = 'center';
  for (let i = first; i <= last; i += 1) {
    if (toX(i) >= LEFT) ctx.fillText(String(i), toX(i), AXIS_Y + 11);
  }

  ctx.textAlign = 'right';
  ctx.fillText('Time (bit units)', width - 4, HEIGHT - 8);
}

Object.assign(globalThis.DCS, { renderWaveform });
}());
