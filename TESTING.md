# Phase 1 testing report — 23 December 2026

## Results

| Check | Result |
|---|---|
| Manifest V3 validity, name, version 1.0.0 | Passed (Chrome installed it) |
| Unpacked load from chrome://extensions | Passed in desktop Chrome |
| Toolbar icon opens popup | Passed, opened twice |
| Popup readability and layout at standard desktop size | Passed after correcting narrow initial width |
| Four booking categories | Passed in the extension page |
| Settings access and default reset | Passed |
| Larger text preference and category persistence | Passed; toggled larger text and reloaded, category persisted |
| General Details preview and disabled personal data fields | Passed |
| QuickFill placeholder | Passed; displayed Phase 4 message |
| Official booking link | Passed; opened official portal |
| Reference website URL | Verified by browsing and static assertion |
| Icon files and sizes, module references, permissions | Passed automated checks |
| Console | No red JavaScript errors observed in extension page console; Chrome also reported non-error warnings/issues. Added field names after review. |
| Independent headless Chrome test | Blocked by crash-reporter startup failure in sandbox; manual Chrome tests succeeded |
| Cross-device / narrow viewport tests | Pending; the extension is designed for desktop Chrome, standard toolbar width checked |
| GitHub publish | Blocked by restricted .git directory and terminal DNS failure |

## Reproduce
From project root, use Node 24 and run node tests/preferences.mjs. Use node --check on source modules. The optional tests/smoke.mjs targets an isolated headless Chrome profile. For manual verification, load the folder containing manifest.json via chrome://extensions/ and open TTD QuickFill from the toolbar. Switch to all four categories, test QuickFill/Add Pilgrim placeholders, settings and reset, reopen, verify the official and reference links, and inspect the popup developer console.

Phase 1 does not implement passenger storage, TTD integration, autofill, or destructive passenger data operations. No personal data or real booking was used during testing.


## Phase 2 — 23 December 2026
- Passed node tests/preferences.mjs and node tests/booking.mjs plus JavaScript syntax checks. The booking suite simulates Chrome storage and serialized locks. It checks required fields, invalid formats, adding one to six, rejecting a seventh, duplicates, concurrent saves, masking, editing without changing neighbors, deleting individually, count updates, independent contact edits, optional Gothram, clearing and write failure.
- Manually verified the installed Chrome extension page using synthetic data. Checked empty state, required-field errors, adding, masked ID, reload persistence, age edit, confirmed deletion, general details save with blank Gothram, reloading, clear confirmation, and removal. No test records remain.
- Pending verification includes a full Chrome restart, popup close/reopen with saved records, narrow layout and console review for Phase 2. Headless startup was previously blocked. Do not restart a shared browser with active work for testing.
- To repeat, load the unpacked folder per README. Add a synthetic passport profile and general details, reopen the toolbar popup and restart a dedicated test browser. Check both records in a second category. Edit, cancel a deletion, then confirm it. Verify contact details remain. Clear only a dedicated test profile. Inspect the popup console and check normal and larger text layouts.

## Phase 3 - 23 December 2026

| Check | Result |
|---|---|
| MV3 v1.1.0 and exact HTTPS host scope | Passed automated checks and Chrome extension reload |
| Existing Phase 2 regression tests and JS syntax | Passed |
| Domain spoofing, category ambiguity, confidence, ordered row pairing and count mismatch | Passed Node recognition suite |
| Chrome local synthetic form fixture | All 12 assertions passed: waiting, delayed row mutation, general fields and OTP exclusion, selection metadata, table mapping, dropdown, added row, no field values in message, disabled control, duplicate ambiguity, unsupported heading, removed form |
| Official TTD homepage active-tab status | Passed in Chrome popup; no recognized category, zero detected fields |
| Non-TTD site status | Passed in Chrome popup; no website inspection |
| Live Angapradakshinam slot stage | Read-only inspection in Brave: official route and heading present, details form absent |
| Actual live passenger/general/seva details forms | Pending: no available slot/details form; mapping remains provisional |
| Real forms for other categories and cross-browser tests | Pending |
| QuickFill or booking submission | Intentionally absent; no site fields were filled or booking controls activated |

Repeat the fixture by opening tests/form-fixture.html in desktop Chrome. It uses synthetic DOM and a mock Runtime Messaging layer to exercise the actual content observer; it does not simulate production authentication or prove compatibility with live website markup. Run node tests/recognition.mjs for pure recognition and pairing checks. Reload the installed extension and the official tab. Open the toolbar popup on the official portal and an unrelated site, and compare status. When a real booking-details stage is legitimately available, inspect the recognized fields against the actual labels without entering or submitting any personal details.

The full live form verification criterion is not yet met. No Phase 4 functionality was implemented.

## Phase 4 preview - 23 December 2026

| Check | Result |
|---|---|
| v1.2.0 unpacked Chrome reload and popup | Passed |
| Live actions disabled on unverified pages | Passed, popup |
| Practice link and synthetic plan | Passed in Chrome |
| QuickFill seven general and ten passenger fields | Passed in Chrome, 17/17 verified |
| Quick Paste mobile and email | Passed actual Chrome Copy and Ctrl+V, 2/17 |
| Pause and Type Assist | Passed Chrome, retained 2/17 then manually typed city, 3/17 |
| Page reload | Passed Chrome, reset progress |
| Multiple row pairing and missing details | Passed Node plan tests |
| Mismatched rows, dynamic structure invalidation, incorrect ID/mobile | Passed Node tests |
| Cancel, restart, clipboard failure, rejected direct population, non-overwrite | Passed Node tests |
| Phase 1-3 suites | Passed Node regression tests |
| Real TTD details fields, rejected paste on live site, real profiles, profile choice/reordering in assistance | Pending; no verified live details adapter |

Practice simulations are not evidence of actual TTD site compatibility. Browser paste-rejection switch and six-profile full browser run were not separately exercised. After changing the mapped control progress listener, Node suites were rerun; the revised listener requires further Chrome regression review. No test booking, payment, security-control interaction or real personal data transmission occurred.

## Phase 5 - security and reliability (23 December 2026)

| Check | Result |
|---|---|
| Invalid/missing/corrupt records and unknown schema versions | Passed Node, corruption preserved |
| Malformed messages, unexpected sender/frame/origin and arbitrary report text | Passed Node and Chrome fixture |
| Masked ID, general phone/email, numbered pilgrim label | Passed Node, masked installed Chrome dashboard |
| Backup JSON round trip, malformed backup, length bound, stale restore, corrupted-data recovery | Passed Node |
| Storage failure, record conflicts, no sensitive diagnostic content | Passed Node |
| Existing preference, booking, recognition and assistance suites | Passed Node |
| MV3 reload / permission scope / no external sources | Passed Chrome reload and manifest assertions |
| Official homepage read-only scan on tightened protocol | Passed Chrome |
| Delayed row rendering, dynamic changes, unauthorized message rejection, pagehide disconnect | Initial observer regression found and corrected; Chrome fixture passed all 14 assertions |
| Backup page and confirmation UI | Passed Chrome: download disabled until acknowledgement, replacement disabled until file validation and confirmation; cancelled without changes |
| Actual export and restore against synthetic Chrome profile | Pending; existing profile not overwritten or exported |
| Clear all data | Storage operation passed Node; confirmation UI included, no destructive action on real profile |
| Rapid duplicate actions and interrupted workflow | Generation and pending guards implemented; previous assistance suite passed; stress/browser interruption tests pending |
| Real live TTD form actions | Still gated (Phases 3–4 pending real mappings) |

All source JavaScript passed node --check. No personal data was exported, imported, cleared, or sent to an external site during this update. No booking was submitted. See SECURITY.md for limitations.

## Phase 6 release preview
See TESTING_REPORT.md for final regression, package verification and outstanding compatibility checks.
