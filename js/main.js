// A regular script (not a module), so it also works from file://.
// The wrapper keeps helper names private. Shared functions go in DCS.
(function () {
'use strict';
globalThis.DCS ??= {};
const { textToBinary, formatBinaryBytes, bitStuffing, generateCRC, appendCRC, encodeSignal, renderWaveform, recoverMessage } = globalThis.DCS; // from earlier scripts
/**
 * Application controller: connects the three modules to the page.
 * It only calls module functions; no algorithm is repeated here.
 */

const POLYNOMIAL = '11011';
const MAX_CHARS = 500; // keeps the waveform responsive

/**
 * Purpose: run the sender side.
 * Input: message text and encoding method name.
 * Output: { binary, stuffed, remainder, codeword, signal }.
 * How it works: UTF-8 binary, bit stuffing, CRC, then line encoding.
 * Why it is needed: it lets the page and the tests share one sender order.
 */
function send(message, method) {
  const binary = textToBinary(message); // rejects empty text
  const stuffed = bitStuffing(binary);
  const remainder = generateCRC(stuffed, POLYNOMIAL);
  const codeword = appendCRC(stuffed, POLYNOMIAL);
  return { binary, stuffed, remainder, codeword, signal: encodeSignal(codeword, method) };
}

/**
 * Purpose: connect the form to the pipeline.
 * Input: the page document. Output: none (the page is updated).
 * How it works: on submit it sends, draws, then receives. Only the signal
 * object is passed to the receiver, never the sender's text or bits.
 * Why it is needed: it shows every stage and reports errors clearly.
 */
function init(doc) {
  const $ = (id) => doc.getElementById(id);
  const show = (id, text) => { $(id).textContent = text; };
  const RECEIVER_IDS = ['decoded', 'crc', 'rstuffed', 'destuffed', 'recovered'];

  function run(event) {
    event?.preventDefault();
    show('error', '');
    $('results').hidden = true;
    let sent;
    try {
      const message = $('message').value;
      if (message.length > MAX_CHARS) throw new Error(`Use at most ${MAX_CHARS} characters.`);
      sent = send(message, $('method').value);
      $('results').hidden = false; // visible before drawing, so the width is known
      show('original', message);
      show('binary', formatBinaryBytes(sent.binary));
      show('stuffed', sent.stuffed);
      show('polynomial', POLYNOMIAL);
      show('remainder', sent.remainder);
      show('codeword', sent.codeword);
      show('methodName', `${sent.signal.method}, ${sent.signal.bitCount} bits`);
      renderWaveform(sent.signal, $('wave'));
    } catch (error) {
      console.error('Sender stage failed:', error);
      $('results').hidden = true; // never leave half-filled results on screen
      show('error', error.message);
      return;
    }

    RECEIVER_IDS.forEach((id) => show(id, '—'));
    const status = $('status');
    try {
      const got = recoverMessage(sent.signal, POLYNOMIAL);
      show('decoded', got.decodedCodeword);
      show('crc', got.crcPassed ? 'PASSED' : 'FAILED');
      show('rstuffed', got.stuffedData);
      show('destuffed', formatBinaryBytes(got.destuffedBinary));
      show('recovered', got.recoveredMessage);
      status.className = 'ok';
      status.textContent = 'Transmission successful: message recovered';
    } catch (error) {
      console.error('Receiver stage failed:', error);
      if (error.message.includes('CRC')) show('crc', 'FAILED');
      status.className = 'bad';
      status.textContent = `Transmission failed. ${error.message}`;
    }
  }

  // Tells launch-check.js that the modules loaded.
  doc.documentElement.dataset.ready = 'true';
  $('form').addEventListener('submit', run);
  run(); // show the default HELLO example on load
}

// Tests import this file in Node, where there is no page.
if (typeof document !== 'undefined') init(document);

Object.assign(globalThis.DCS, { POLYNOMIAL, MAX_CHARS, send });
}());
