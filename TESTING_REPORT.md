# Phase 6 testing report — 23 December 2026
Version 1.4.0 preview. Environment: Windows NT 10.0.26300.0, desktop Chrome 159.0.8154.113, Node 24.13.0.

## Test plan and results
Run suites from repository root. PASS means the specified check passed, not that every related live flow is supported.

| Test | Status | Evidence |
|---|---|---|
| Manifest, icons, assets, category views, settings and preferences | PASS | node tests/preferences.mjs |
| Passenger CRUD, six limit, validation, masking, concurrency, write failure | PASS | node tests/booking.mjs (mock storage) |
| Origin, category recognition, ambiguity, rows, count mismatch | PASS | node tests/recognition.mjs (synthetic) |
| Practice plan, strict values, duplicate execution, interruption, rejection, earlier pending wrap | PASS | node tests/assistance.mjs (synthetic controls) |
| Schema, corrupt records, messages, backup roundtrip, conflicts, diagnostic privacy, clear | PASS | node tests/security.mjs (mock storage) |
| JavaScript syntax | PASS | node --check for every extension JS file |
| ZIP package integrity | PASS | 43 runtime files, 53,940 bytes; extracted SHA-256 hashes matched every source file; manifest root |
| Existing unpacked development copy reload | PASS | Chrome extensions card displayed 1.4.0 preview, enabled, Reloaded |
| Toolbar popup on non-portal page | PASS | Chrome displayed dashboard, masked saved details, read-only status and disabled live modes |
| Fresh ZIP installation in Chrome | NOT TESTED | OS picker could not be inspected by available UI automation; existing copy re-enabled and reloaded; install manually |
| Final browser category switching, settings, full CRUD, close/reopen, practice run | PARTIAL | Current popup rendered; automated regression passed. Earlier phases' browser checks documented in TESTING.md; not all repeated on final version |
| Browser backup export/import with synthetic records | NOT TESTED | Node roundtrip passed; no real user records exported or replaced |
| Browser console, Chrome restart, zoom 80/100/125/150%, narrow displays, macOS/Linux, other Chrome versions | NOT TESTED | Full matrix pending; minimum manifest version does not establish compatibility |
| Live site performance and quota traffic | NOT TESTED | No timing claims; 3–5 second objective not verified |

## Actual TTD compatibility
The following refers to real booking details forms, not synthetic controls or headings.

| Category | Status | Reason |
|---|---|---|
| Special Entry Darshan (₹300) | NOT TESTED | Detailed live form not observed |
| Srivani | NOT TESTED | Detailed live form not observed |
| Srivari Seva | NOT TESTED | Detailed live form not observed |
| Group Seva | NOT TESTED | Detailed live form not observed |
| Arjitha Seva | NOT TESTED | Detailed live form not observed |
| Senior Citizen / special categories | NOT TESTED | Detailed live form not observed |
| Angapradakshinam | PARTIAL | Prior phase verified official slot-stage heading/location only; no passenger details stage |

Prior Phase 3/5 browser evidence: read-only official homepage recognition, unrelated-site rejection, synthetic DOM fixture including observer cleanup. Prior Phase 4 browser evidence: 17/17 synthetic fields QuickFill, two fields Quick Paste, Type Assist and reload. These are historical, not fresh final-package results.

## Performance and remaining tests
Popup requests now coalesce, identical metadata does not rerender, and hidden pages stop scheduling scans. Content observer is debounced; practice has no live DOM observation. Package is about 53 KB. No browser CPU/memory or latency benchmark was conducted. In a dedicated test profile, install the extracted ZIP, verify each category and editor at 80/100/125/150% zoom, validate masking and backup on synthetic data, toggle simulation scenarios, check rapid clicking and changed rows, reload, inspect console and worker errors. Repeat on supported OS/browser versions. When legitimately available, inspect real form metadata read-only and document labels, rows and differences without submission. No live booking, payment, OTP or CAPTCHA action was performed.

**Release decision:** suitable for local preview testing, not verified production autofill or public submission.
