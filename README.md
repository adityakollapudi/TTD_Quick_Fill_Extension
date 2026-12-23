# TTD QuickFill — Phase 2 (v1.0.0)

An independent Chrome extension foundation for preparing TTD darshan and seva booking information. Future phases aim to reduce repetitive entry time while respecting official booking controls. This release does not fill forms or interact with booking pages.

## Technology
HTML5, CSS3, vanilla JavaScript ES modules, Manifest V3, Chrome Storage API, and a reserved Runtime Messaging helper. No dependencies or build process.

## Structure
- ttd-quickfill/manifest.json — action, icons, storage permission
- ttd-quickfill/popup/ — popup shell, CSS, controller
- ttd-quickfill/pages/ — dashboard and settings render functions (shared popup shell)
- ttd-quickfill/components/ — reusable header, navigation, cards and editor.js dialogs
- ttd-quickfill/scripts/common.js — category definitions, official URLs, notifications, future runtime messaging
- ttd-quickfill/storage/ — preferences and versioned shared booking records
- ttd-quickfill/assets/icons/ — 16, 32, 48 and 128px PNGs
- tests/ — dependency-free tests
- TESTING.md — verification results

## Install
1. Open chrome://extensions/ in desktop Google Chrome.
2. Enable Developer mode and choose Load unpacked.
3. Select the ttd-quickfill folder containing manifest.json.
4. Click TTD QuickFill from the toolbar or Extensions menu.

After editing, click Reload on its card in chrome://extensions/ and reopen the popup. Run node tests/preferences.mjs and node tests/booking.mjs from the repository root using Node 24. Run node tests/smoke.mjs for an isolated Chrome test if supported. Set CHROME_PATH if Chrome is installed elsewhere.

## Phase 2 passenger management
All four categories share one ordered list. Choose Add Pilgrim, enter the five required fields and Save. Edit or delete from a card. Delete requires confirmation. General Details has a separate Add or Edit action. Gothram is optional. Clear form resets unsaved inputs. Cancel discards changes. Settings → Clear all booking data removes profiles and general details after confirmation and retains preferences.

Only saved changes persist. chrome.storage.local holds the full identity numbers without encryption. Masking is for display only. Use synthetic data for testing. No extension backend, site permissions, or content scripts. QuickFill remains a Phase 4 notice.

scripts/validation.js defines format checks and document choices. Ages 1–120 and alphanumeric passports of 4–20 characters are application assumptions. Aadhaar validation checks format only. Outside India, generic international phone and postal checks apply. No official acceptance or ID authenticity is verified.

storage/storage.js uses stable UUIDs and Web Locks to serialize writes. The popup loads the latest snapshot on opening. Reopen other already-open views to see changes. Concurrent edits to the same record use the last saved values.

## Roadmap
- Phase 3: verify official forms and introduce category adapters, dynamic row detection, dropdown mapping and narrowly scoped content scripts. Request additional permissions only when necessary.
- Phase 4: user-triggered QuickFill where permitted, guided paste, manual Type Assist and value verification. Route messages through explicitly registered extension components.
- Phase 5: encryption, security review, reliability and error handling.
- Phase 6: performance and compatibility tests and production packaging. The 3–5 second target has not been measured.

Never bypass CAPTCHA, OTP, waiting rooms, paste restrictions or other site controls. Payment and final submission remain manual. No affiliation with TTD and no guarantee of ticket availability.

Official booking portal: https://ttdevasthanams.ap.gov.in/
Functional reference: https://www.ttddarshanautofill.com/

## Release workflow
Validate and commit each completed phase to the requested GitHub repository. Stop for review before the next phase.
