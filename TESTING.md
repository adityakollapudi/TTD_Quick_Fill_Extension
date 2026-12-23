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
