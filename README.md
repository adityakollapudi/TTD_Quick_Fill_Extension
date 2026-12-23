# TTD QuickFill — Phase 1 (v1.0.0)

An independent Chrome extension foundation for preparing TTD darshan and seva booking information. Future phases aim to reduce repetitive entry time while respecting official booking controls. This release does not fill forms or store personal booking information.

## Technology
HTML5, CSS3, vanilla JavaScript ES modules, Manifest V3, Chrome Storage API, and a reserved Runtime Messaging helper. No dependencies or build process.

## Structure
- ttd-quickfill/manifest.json — action, icons, storage permission
- ttd-quickfill/popup/ — popup shell, CSS, controller
- ttd-quickfill/pages/ — dashboard and settings render functions (shared popup shell)
- ttd-quickfill/components/ — reusable header, navigation and cards
- ttd-quickfill/scripts/common.js — category definitions, official URLs, notifications, future runtime messaging
- ttd-quickfill/storage/ — preferences and repository boundary
- ttd-quickfill/assets/icons/ — 16, 32, 48 and 128px PNGs
- tests/ — dependency-free tests
- TESTING.md — verification results

## Install
1. Open chrome://extensions/ in desktop Google Chrome.
2. Enable Developer mode and choose Load unpacked.
3. Select the ttd-quickfill folder containing manifest.json.
4. Click TTD QuickFill from the toolbar or Extensions menu.

After editing, click Reload on its card in chrome://extensions/ and reopen the popup. Run node tests/preferences.mjs from the repository root using Node 24. Run node tests/smoke.mjs for an isolated Chrome test if supported. Set CHROME_PATH if Chrome is installed elsewhere.

## Phase 1 implemented
Four booking categories and settings navigation, branded toolbar and popup icons, category dashboard, 0/6 pilgrim empty state, all seven General Details fields as disabled previews, official booking link, getting started, language and theme previews, version and privacy information, reference website, and clear data/add/QuickFill notices. Larger text, remember-category and preference reset are functional, with storage.local used exclusively for preferences. Only storage permission is requested. Runtime messaging is prepared but unused. No scripts are injected.

## Roadmap and integration
- Phase 2: separate local profile repository for up to six ordered pilgrims, CRUD, general details and input validation. Establish protection and key handling before retaining ID numbers.
- Phase 3: verify official forms and introduce category adapters, dynamic row detection, dropdown mapping and narrowly scoped content scripts. Request additional permissions only when necessary.
- Phase 4: user-triggered QuickFill where permitted, guided paste, manual Type Assist and value verification. Route messages through explicitly registered extension components.
- Phase 5: encryption, security review, reliability and error handling.
- Phase 6: performance and compatibility tests and production packaging. The 3–5 second target has not been measured.

Never bypass CAPTCHA, OTP, waiting rooms, paste restrictions or other site controls. Payment and final submission remain manual. No affiliation with TTD and no guarantee of ticket availability.

Official booking portal: https://ttdevasthanams.ap.gov.in/
Functional reference: https://www.ttddarshanautofill.com/

## Release workflow
Validate and commit each completed phase to the requested GitHub repository. Stop for review before the next phase.
