# Testing

## Automated tests (executed)
Command: `node --test --test-reporter=tap` (Node 22; `npm test` runs the same tests).

| Test name | Input | Expected | Actual | Status |
|---|---|---|---|---|
| NRZ-L: HELLO | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| NRZ-L: DATA COMMUNICATION | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| NRZ-L: Hello বাংলাদেশ | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| NRZ-L: 123456789 | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| NRZ-L: Hello, World! | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| NRZ-L: Hi there, this is a test: spaces & punctuation! | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| NRZ-L: long data with many ones, and segment timing | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| NRZ-I: HELLO | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| NRZ-I: DATA COMMUNICATION | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| NRZ-I: Hello বাংলাদেশ | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| NRZ-I: 123456789 | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| NRZ-I: Hello, World! | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| NRZ-I: Hi there, this is a test: spaces & punctuation! | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| NRZ-I: long data with many ones, and segment timing | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Manchester: HELLO | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Manchester: DATA COMMUNICATION | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Manchester: Hello বাংলাদেশ | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Manchester: 123456789 | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Manchester: Hello, World! | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Manchester: Hi there, this is a test: spaces & punctuation! | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Manchester: long data with many ones, and segment timing | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Differential Manchester: HELLO | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Differential Manchester: DATA COMMUNICATION | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Differential Manchester: Hello বাংলাদেশ | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Differential Manchester: 123456789 | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Differential Manchester: Hello, World! | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Differential Manchester: Hi there, this is a test: spaces & punctuation! | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Differential Manchester: long data with many ones, and segment timing | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| AMI: HELLO | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| AMI: DATA COMMUNICATION | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| AMI: Hello বাংলাদেশ | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| AMI: 123456789 | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| AMI: Hello, World! | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| AMI: Hi there, this is a test: spaces & punctuation! | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| AMI: long data with many ones, and segment timing | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Pseudoternary: HELLO | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Pseudoternary: DATA COMMUNICATION | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Pseudoternary: Hello বাংলাদেশ | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Pseudoternary: 123456789 | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Pseudoternary: Hello, World! | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Pseudoternary: Hi there, this is a test: spaces & punctuation! | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Pseudoternary: long data with many ones, and segment timing | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| empty input is rejected | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| invalid binary is rejected | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| malformed signal is rejected | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| a changed level is caught by CRC | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| NRZ-L decoding | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| NRZ-I decoding | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Manchester decoding | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Differential Manchester decoding | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| AMI decoding | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Pseudoternary decoding | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| initial level handling | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| invalid signals are rejected | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| missing segment is rejected | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| missing midpoint transition is rejected | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| invalid bipolar polarity is rejected | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| [mock] CRC is verified before de-stuffing and CRC bits are removed | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| [mock] CRC failure rejects the message | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| [mock] multi-byte UTF-8 recovery | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| [mock] bad alignment, bad UTF-8 and bad polynomial are rejected | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| [integration] real sender modules | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| "A" converts to 01000001 | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| "HELLO" converts to the correct UTF-8 binary | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Bangla, mixed and multibyte text round-trips | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| empty and invalid text is rejected | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| invalid binary is rejected | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| malformed UTF-8 is rejected | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| stuffing 111111 gives 1111101 | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| de-stuffing 1111101 gives 111111 | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| long runs of ones are stuffed at every fifth one | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| malformed stuffed sequences are rejected | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| random stuffing round-trips | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| CRC generation is correct | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| CRC verification through the sender pipeline | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| every single-bit corruption is detected | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| known limit: two errors 6 bits apart are not detected by 11011 | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| invalid polynomials are rejected | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| known waveforms | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| object shape, initial levels, durations and continuity | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| Manchester and Differential Manchester transitions | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| bipolar pulses alternate | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| invalid input and method are rejected | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| calls do not share state | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| long bitstream | Data defined in the test of this name | All assertions hold | Assertions held | Pass |
| renderer draws transitions at bit start and midpoint | Data defined in the test of this name | All assertions hold | Assertions held | Pass |

## Browser tests (executed)
Headless Chromium driven by Playwright on Linux. The extracted `index.html` was opened with `file://` in offline mode.

| Test name | Input | Expected | Actual | Status |
|---|---|---|---|---|
| HELLO result shown on load | See name | Behaviour named in the test | As expected | Pass |
| NRZ-L: HELLO | HELLO | Results, waveform, CRC PASSED, same message | As expected | Pass |
| NRZ-L: DATA COMMUNICATION | DATA COMMUNICATION | Results, waveform, CRC PASSED, same message | As expected | Pass |
| NRZ-L: Hello বাংলাদেশ | Hello বাংলাদেশ | Results, waveform, CRC PASSED, same message | As expected | Pass |
| NRZ-L: 123456789 | 123456789 | Results, waveform, CRC PASSED, same message | As expected | Pass |
| NRZ-L: Hello, World! | Hello, World! | Results, waveform, CRC PASSED, same message | As expected | Pass |
| NRZ-I: HELLO | HELLO | Results, waveform, CRC PASSED, same message | As expected | Pass |
| NRZ-I: DATA COMMUNICATION | DATA COMMUNICATION | Results, waveform, CRC PASSED, same message | As expected | Pass |
| NRZ-I: Hello বাংলাদেশ | Hello বাংলাদেশ | Results, waveform, CRC PASSED, same message | As expected | Pass |
| NRZ-I: 123456789 | 123456789 | Results, waveform, CRC PASSED, same message | As expected | Pass |
| NRZ-I: Hello, World! | Hello, World! | Results, waveform, CRC PASSED, same message | As expected | Pass |
| Manchester: HELLO | HELLO | Results, waveform, CRC PASSED, same message | As expected | Pass |
| Manchester: DATA COMMUNICATION | DATA COMMUNICATION | Results, waveform, CRC PASSED, same message | As expected | Pass |
| Manchester: Hello বাংলাদেশ | Hello বাংলাদেশ | Results, waveform, CRC PASSED, same message | As expected | Pass |
| Manchester: 123456789 | 123456789 | Results, waveform, CRC PASSED, same message | As expected | Pass |
| Manchester: Hello, World! | Hello, World! | Results, waveform, CRC PASSED, same message | As expected | Pass |
| Differential Manchester: HELLO | HELLO | Results, waveform, CRC PASSED, same message | As expected | Pass |
| Differential Manchester: DATA COMMUNICATION | DATA COMMUNICATION | Results, waveform, CRC PASSED, same message | As expected | Pass |
| Differential Manchester: Hello বাংলাদেশ | Hello বাংলাদেশ | Results, waveform, CRC PASSED, same message | As expected | Pass |
| Differential Manchester: 123456789 | 123456789 | Results, waveform, CRC PASSED, same message | As expected | Pass |
| Differential Manchester: Hello, World! | Hello, World! | Results, waveform, CRC PASSED, same message | As expected | Pass |
| AMI: HELLO | HELLO | Results, waveform, CRC PASSED, same message | As expected | Pass |
| AMI: DATA COMMUNICATION | DATA COMMUNICATION | Results, waveform, CRC PASSED, same message | As expected | Pass |
| AMI: Hello বাংলাদেশ | Hello বাংলাদেশ | Results, waveform, CRC PASSED, same message | As expected | Pass |
| AMI: 123456789 | 123456789 | Results, waveform, CRC PASSED, same message | As expected | Pass |
| AMI: Hello, World! | Hello, World! | Results, waveform, CRC PASSED, same message | As expected | Pass |
| Pseudoternary: HELLO | HELLO | Results, waveform, CRC PASSED, same message | As expected | Pass |
| Pseudoternary: DATA COMMUNICATION | DATA COMMUNICATION | Results, waveform, CRC PASSED, same message | As expected | Pass |
| Pseudoternary: Hello বাংলাদেশ | Hello বাংলাদেশ | Results, waveform, CRC PASSED, same message | As expected | Pass |
| Pseudoternary: 123456789 | 123456789 | Results, waveform, CRC PASSED, same message | As expected | Pass |
| Pseudoternary: Hello, World! | Hello, World! | Results, waveform, CRC PASSED, same message | As expected | Pass |
| empty input shows error, hides results | See name | Behaviour named in the test | As expected | Pass |
| 500 characters recovered | See name | Behaviour named in the test | As expected | Pass |
| long waveform scrolls | See name | Behaviour named in the test | As expected | Pass |
| 375px width: no page overflow | no page overflow | Results, waveform, CRC PASSED, same message | As expected | Pass |
| no console errors after the empty-input test | See name | Behaviour named in the test | As expected | Pass |
| only local files requested | See name | Behaviour named in the test | As expected | Pass |

## Not executed
- Windows 11, Microsoft Edge, including a real double-click.
- High-DPI screen and live window-resize visual check.
- Manual viva-style comparison of every method's waveform on screen.
