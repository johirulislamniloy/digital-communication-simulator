# Interactive Digital Data Transmission & Signal Encoding Simulator
CSE 312 Data Communication Lab

## 1. Overview
A browser app that turns a message into bits, protects it, draws the line signal and recovers the message from that signal.

## 2. Objectives
Show each sender and receiver stage, compare six line codes, and demonstrate error detection with CRC.

## 3. Technologies
HTML5, CSS3, vanilla JavaScript (regular scripts), Canvas, Node.js test runner.

## 4. Structure
- `index.html`, `css/style.css`: the dashboard
- `js/`: `binary`, `bitStuffing`, `crc` (sender), `encoding`, `waveform` (signal), `decoding` (receiver), `main` (controller)
- `tests/`: sender, signal, receiver and integration tests

## 5. How to run (Windows 11)
1. Right-click the ZIP and choose **Extract All**.
2. Open the `digital-communication-simulator` folder.
3. Double-click `index.html`.

Nothing to install, and no internet or server is needed. Do not open the file from inside the ZIP, because the other files would be missing.

**Why regular scripts?** Browsers block ES modules on `file://` pages. So each file in `js/` is now a regular script. It keeps its helpers private inside a function and shares its main functions through one object, `globalThis.DCS`. `index.html` loads the files in dependency order.

## 6. Workflow
Message → UTF-8 binary → bit stuffing → CRC (polynomial 11011) → codeword → line encoding → waveform → decoding → CRC check → CRC removal → de-stuffing → text.

## 7. Eight features
1. **Text/binary conversion:** UTF-8, 8 bits per byte, so Bangla works.
2. **Bit stuffing:** a 0 is added after five 1s.
3. **CRC generation:** modulo-2 (XOR) division gives a 4-bit remainder.
4. **Signal encoding:** six methods (below).
5. **Waveform visualization:** Canvas drawing with axes, bit boundaries and positions.
6. **Signal decoding:** levels become bits again.
7. **CRC verification:** a non-zero remainder rejects the data.
8. **De-stuffing and recovery:** stuffed zeros are removed and UTF-8 is decoded.

## 8. Encoding methods
| Method | Rule |
|---|---|
| NRZ-L | 1 = +1, 0 = -1 |
| NRZ-I | 1 inverts the level, 0 keeps it (starts at +1) |
| Manchester | 1 = high then low, 0 = low then high (opposite of IEEE 802.3) |
| Differential Manchester | 0 changes level at the bit start; every bit changes at the middle |
| AMI | 0 = zero level, 1 = alternating +1/-1 |
| Pseudoternary | 1 = zero level, 0 = alternating +1/-1 |

## 9. Waveform generation without MATLAB
**Encoding** is calculation: `encodeSignal` returns segments `{start, end, level}`. **Rendering** is drawing: `renderWaveform` converts time to x pixels (48 px per bit) and level to y pixels, then draws horizontal lines and vertical transitions on a Canvas. It never calculates levels. Long signals scroll horizontally.

## 10. Receiver decoding
`recoverMessage` gets only the signal object. It validates timing and levels, decodes them by method, checks the CRC, removes 4 CRC bits, de-stuffs and converts to text. The sender's strings are not passed to it.

## 11. Important functions
| File | Functions |
|---|---|
| binary.js | `textToBinary`, `binaryToText`, `formatBinaryBytes` |
| bitStuffing.js | `bitStuffing`, `bitDestuffing` |
| crc.js | `modulo2Division`, `generateCRC`, `appendCRC`, `verifyCRC` |
| encoding.js / waveform.js | `encodeSignal` / `renderWaveform` |
| decoding.js | `decodeSignal`, `recoverMessage` |
| main.js | `send` (sender order); connects the page |

## 12. Testing
Testing is only for developers and needs Node.js 18 or newer: `npm test`. Running the app does not. See `TESTING.md`.

## 13. Known limitations
- CRC detects errors but cannot correct them. Because 11011 = (x+1)²(x²+x+1), some 2-bit errors (positions a multiple of 6 apart) pass.
- No noise, attenuation or clock recovery: the signal is ideal.
- No frame flags. CRC bits are not stuffed.
- The page accepts at most 500 characters.
- Bit positions are labelled (b1, b2, ...), not bit values.

## Integration changes
- `decoding.js`: AMI and Pseudoternary now accept `initialLevel` 0, which the encoder sends.
- `waveform.js`: canvas colours changed for the dark theme.
