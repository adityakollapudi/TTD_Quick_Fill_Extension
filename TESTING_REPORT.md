# TTD QuickFill 2.0.0-beta | 25 December 2026

Windows, Node 26.15.1. All ten automated suites passed using synthetic records.

| Scope | Suites | Result |
| --- | --- | --- |
| Storage, settings and recovery | booking, preferences, security, release | Passed both booking schemas, encrypted round trips, incorrect passwords, modified backups, sender and origin checks |
| Form integration | recognition, assistance, live-sed, guided | Passed simulated portal checks including three distinct profiles, field reversion and duplicate protection |
| Preparation and website | categories, experience, release | Passed assignment ordering and simulated walkthrough controls for one, three and six rows |

The six-row assignment function took 9 ms for 10,000 iterations in one Node run. This measures JavaScript assignment only. The release ZIP passed a CRC check and byte comparison for all 51 extension files. The site displays the matching SHA-256 digest.

## Arjitha Seva compatibility update (build 1.9.99.2)

Synthetic checks cover the exact observed route, shared-card section boundaries in either order, two distinct pilgrims (15/15 fields), custom dropdown route checks, forged and cross-category requests, and popup enablement. The live page has not been inspected or verified.

## Arjitha Seva ticket-count correction (build 1.9.99.3)

Read-only browser inspection confirmed Unjal Seva displays one ticket and two pilgrim forms. It also confirmed the readonly gender menu uses Male, Female and Transgender, and Photo ID Proof uses the idType input, initially disabled along with idNumber. No values were entered or booking submitted. Regression tests cover separate ticket and pilgrim counts, two explicit assignments, changed summaries, the category-specific dropdown name and existing SED constraints. After reloading the unpacked extension in Brave, the real portal popup recognized two rows, one Seva ticket, all five general fields and all ten pilgrim fields (15/15 recognized), and displayed the two-profile selection controls. Actual assignment, field entry and validation were not exercised on the live portal; they require user verification.

## Quick Paste and Type Assist readiness correction (build 1.9.99.4)

Regression coverage verifies that a recognized two-row Arjitha Seva report can change field readiness between popup selection, worker rescan and guide staging without losing its assignments. Tests also reject changed row tokens, ticket counts, control types, replaced control references and missing rows; guided staging does not write values. QuickFill retains strict preflight checks. Live reproduction of the reported Quick Paste error was not performed in this turn.

## Automatic QuickFill readiness and guided copy (build 1.9.99.5)

Live read-only Brave inspection showed the Kalyana Kankanam form has one recognized row, 10/10 mapped fields, and an enabled QuickFill button after one profile is selected. The popup still reported a form-change warning. Regression checks cover readiness-only changes in QuickFill preflight and during entry, and guided clipboard fallback and progress. Actual live filling was not performed.

## Live preparation transport correction (build 1.9.99.6)

On the actual Kalyana Kankanam Arjitha Seva details page in Brave, QuickFill reproduced a content-payload rejection despite recognizing 10/10 fields. Passing the validated request as JSON text preserved its nullable metadata across the scripting boundary. After reloading the main unpacked extension, selecting one profile and clicking QuickFill, the confirmation panel opened on the same live page. No live personal values were entered or submitted. Regression tests execute the real injected function and check nullable count metadata, document binding, exact routes, guided and automatic staging. Full live entry remains to be checked by the user.

## Open before public release

Chrome and Edge automation failed during startup. Brave could not reach the loopback preview. The live Brave recognition check above passed; full live field entry and cross-browser verification remain pending. Exercise the installed beta and backup download/restore in clean browser profiles. Verify the layout in Brave, Edge and Chrome, capture only fictional profiles for screenshots and video, then verify user-directed field entry with consent on the supported portal. Stop before booking submission.

## Archived report

## Testing report — 23 December 2026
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
