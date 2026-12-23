# TTD QuickFill - Phase 3 (v1.1.0)

An independent Chrome extension for preparing TTD darshan and seva booking information, with read-only recognition of official booking pages. This release does not fill fields, choose tickets or submit bookings. The live passenger form is not yet verified.

## Technology
HTML5, CSS3, vanilla JavaScript, Manifest V3, Chrome Storage and Runtime Messaging APIs. No dependencies or build process.

## Structure
- ttd-quickfill/manifest.json - popup, icons, storage permission, exact official HTTPS host only
- ttd-quickfill/popup/ - popup shell, CSS, controller
- ttd-quickfill/pages/ - dashboard and settings views
- ttd-quickfill/components/ - reusable UI, profile editor, integration status
- ttd-quickfill/scripts/common.js - category definitions, official URLs and notifications
- ttd-quickfill/scripts/validation.js - local data validation
- ttd-quickfill/scripts/pageRecognizer.js - origin and category recognition
- ttd-quickfill/scripts/formDetector.js and fieldMapper.js - semantic sections and metadata
- ttd-quickfill/scripts/passengerRowDetector.js - table and explicit passenger-group detection
- ttd-quickfill/scripts/content.js - debounced read-only scanning and messaging
- ttd-quickfill/scripts/mappingValidator.js - candidate mapping, confidence and count checks
- ttd-quickfill/background/service-worker.js - active tab routing and local storage access restriction
- ttd-quickfill/storage/ - preferences and versioned shared booking records
- ttd-quickfill/assets/icons/ - 16, 32, 48 and 128px PNGs
- tests/ - dependency-free tests and synthetic browser fixture
- TESTING.md - verification results

## Install
1. Open chrome://extensions/ in desktop Google Chrome.
2. Enable Developer mode and choose Load unpacked.
3. Select the ttd-quickfill folder containing manifest.json.
4. Click TTD QuickFill from the toolbar or Extensions menu.
5. For Phase 3, reload the official tab after reloading the extension.

After editing, click Reload on its card in chrome://extensions/ and reopen the popup. Run node tests/preferences.mjs, node tests/booking.mjs and node tests/recognition.mjs from the repository root. Open tests/form-fixture.html locally in Chrome and check for PASS on all fixture assertions. The optional node tests/smoke.mjs targets isolated Chrome, where supported.

## Phase 2 passenger management
All four categories share one ordered list, maximum six. Choose Add Pilgrim, enter the five required fields and Save. Edit or delete from a card. Delete requires confirmation. General Details has a separate Add or Edit action. Gothram is optional. Clear form resets unsaved inputs. Cancel discards changes. Settings > Clear all booking data removes profiles and general details after confirmation and retains preferences.

Only saved changes persist. chrome.storage.local holds full identity numbers without encryption; masking is for display only. Use synthetic data for testing. No extension backend. QuickFill remains a Phase 4 notice. Local data is restricted to trusted extension contexts via Chrome storage access level.

scripts/validation.js defines format checks and document choices. Ages 1-120 and alphanumeric passports of 4-20 characters are application assumptions. Aadhaar validation checks format only. Outside India, generic international phone and postal checks apply. No official acceptance or ID authenticity is verified. storage/storage.js uses stable UUIDs and Web Locks to serialize writes. Reopen other already-open views to see saved changes. Concurrent edits to the same record use last saved values.

## Phase 3 website integration
Open the official HTTPS portal and the extension popup. The integration panel reports the active tab, recognized category, available General Details and Pilgrim Details metadata, selection controls, candidate row mappings, confidence, and missing fields. Refresh manually or let the content-script observer report structural changes. The popup's saved count is compared with the detected row count; rows are paired in order only when counts match and each row's five required fields are recognized and available. This does not authorize writing to the form.

Official portal: https://ttdevasthanams.ap.gov.in/
Functional reference: https://www.ttddarshanautofill.com/

Angapradakshinam slot booking at /apd/slot-booking was observed on the real portal. Its passenger-details form was not accessible because slots were unavailable, and no source screenshots of the detailed form were attached. General fields, table headers, dropdowns, explicit groups and selection labels are conservative provisional aliases based on the supplied description. Other categories have provisional heading recognition; exact routes and detailed forms still need live validation. Confidence is a heuristic score, not a measured probability. Unknown or ambiguous controls remain unmapped; hidden and security-sensitive controls are excluded. Metadata excludes field values, saved identity data and DOM references. The content script does not click or type.

## Roadmap
- Phase 3 verification outstanding: observe real details forms in supported categories, confirm selectors and dropdown semantics, and repeat the integration tests. Do not treat provisional mapping as production-ready.
- Phase 4: user-triggered QuickFill where permitted, guided paste, manual Type Assist and value verification.
- Phase 5: encryption, security review, reliability and error handling.
- Phase 6: performance and compatibility tests and production packaging. The 3-5 second target has not been measured.

Never bypass CAPTCHA, OTP, waiting rooms, paste restrictions or other site controls. Payment and final submission remain manual. No affiliation with TTD and no guarantee of ticket availability.

## Release workflow
Validate, commit and push each completed phase to the requested GitHub repository. Stop for review before the next phase. 

