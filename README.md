# TTD QuickFill - Phase 6 (v1.4.1 preview; live assistance gated)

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

Only saved changes persist. chrome.storage.local holds full identity numbers without encryption; masking is for display only. Use synthetic data for testing. No extension backend. QuickFill, Quick Paste and Type Assist are available in the synthetic practice workspace only. Local data is restricted to trusted extension contexts via Chrome storage access level.

scripts/validation.js defines format checks and document choices. Ages 1-120 and alphanumeric passports of 4-20 characters are application assumptions. Aadhaar validation checks format only. Outside India, generic international phone and postal checks apply. No official acceptance or ID authenticity is verified. storage/storage.js uses stable UUIDs and Web Locks to serialize writes. Reopen other already-open views to see saved changes. The editor checks for stale same-record updates and general-details conflicts.

## Phase 3 website integration
Open the official HTTPS portal and the extension popup. The integration panel reports the active tab, recognized category, available General Details and Pilgrim Details metadata, selection controls, candidate row mappings, confidence, and missing fields. Refresh manually or let the content-script observer report structural changes. The popup's saved count is compared with the detected row count; rows are paired in order only when counts match and each row's five required fields are recognized and available. This does not authorize writing to the form.

Official portal: https://ttdevasthanams.ap.gov.in/
Functional reference: https://www.ttddarshanautofill.com/

Angapradakshinam slot booking at /apd/slot-booking was observed on the real portal. Its passenger-details form was not accessible because slots were unavailable, and no source screenshots of the detailed form were attached. General fields, table headers, dropdowns, explicit groups and selection labels are conservative provisional aliases based on the supplied description. Other categories have provisional heading recognition; exact routes and detailed forms still need live validation. Confidence is a heuristic score, not a measured probability. Unknown or ambiguous controls remain unmapped; hidden and security-sensitive controls are excluded. Metadata excludes field values, saved identity data and DOM references. The content script does not click or type.

## Roadmap
- Phase 3 verification outstanding: observe real details forms in supported categories, confirm selectors and dropdown semantics, and repeat the integration tests. Do not treat provisional mapping as production-ready.
- Phase 4: practice workflow implemented; live form adapters and live storage-to-form integration remain gated pending Phase 3 verification.
- Phase 5: security review, privacy controls, local backup/restore and reliability improvements. No extension-managed encryption.
- Phase 6: regression, scan optimization and preview packaging. Live compatibility and the 3-5 second target remain unverified.

Never bypass CAPTCHA, OTP, waiting rooms, paste restrictions or other site controls. Payment and final submission remain manual. No affiliation with TTD and no guarantee of ticket availability.

## Release workflow
Validate, commit and push each completed phase to the requested GitHub repository. Stop for review before the next phase. 



## Phase 4 preview - data-entry assistance
Open the extension popup and choose **Open practice workspace** under Data-entry assistance. The local extension page uses two synthetic passenger profiles and a mock form. The official portal remains read-only. No live write adapter or real-profile transfer is enabled.

- QuickFill: click the mode to populate blank, recognized native controls, dispatch input/change events, and verify the actual displayed value after a brief settling period. Existing conflicting values remain untouched. Select choices are matched against unique exact or appropriate case-normalized labels.
- Quick Paste: choose a field, click Copy and manually paste into the focused/highlighted control. Clipboard failure reveals the synthetic expected value for manual copying. The next pending field is selected after verification.
- Type Assist: type or select the displayed value manually; the assistant validates only mapped fixture fields. ID and mobile values are compared strictly; only harmless whitespace and selected case differences are normalized.
- Pause preserves in-memory progress; Cancel clears the plan without erasing the form. Restart rebuilds the plan against current controls. Reload starts a new session. Changes to row count or control identity invalidate the plan. Review individual fields and use Next, Previous, Skip and Check value.
- The fixture provides simulation switches for missing contact details, rejected population and rejected paste. It never loads real profiles, never sends information over the network, and provides no booking or submission controls.

New modules: scripts/fieldValidator.js, scripts/quickFill.js, scripts/workflowManager.js, scripts/clipboardManager.js, components/assistPanel.js and practice/ (HTML/CSS/controller). Phase 3 mapping can optionally return local control references to the practice adapter; production recognition messages remain metadata-only. No additional permissions were introduced.

Live activation requires verified real details-form mapping for each category, a reviewed site-permitted interaction adapter, safe real-profile review and pairing, and tests on a legitimate non-submitting live form. These are not completed. Phase 5 adds security and privacy controls without encryption; Phase 6 produces a local release preview; fresh Chrome installation remains pending.

Run node tests/assistance.mjs in addition to the Phase 1-3 suites.


## Phase 5 security and privacy
See SECURITY.md for the threat model, permissions, storage schema, backup and recovery instructions and limitations. The popup masks sensitive values, rejects malformed records or messages, and gives explicit reveal controls. The backup page supports local JSON export/validated replacement after confirmation. Use Settings > Copy sanitized diagnostics to copy only current popup error codes and timestamps. The practice workspace pauses when hidden and has an explicit clipboard clear control. No additional permissions or external network connections.
Run node tests/security.mjs in addition to all existing test suites. Use only synthetic data for destructive backup/restore or clear testing.

## Phase 6 release preview
Download or extract ttd-quickfill-release.zip and follow USER_GUIDE.md. See PROJECT_AUDIT.md, TESTING_REPORT.md, SECURITY_REPORT.md, CHANGELOG.md, PRIVACY_POLICY.md and WEB_STORE_PREPARATION.md. No public publication or live autofill is authorized by this preview.

## Phase 7 - distribution website
The public preview website is hosted at https://ttd-quickfill-sandy.vercel.app/. Its independent static source is in website/; it provides installation guidance, a verified local ZIP checksum, support links and a privacy notice. It collects no passenger data. Vercel direct deployment succeeded; GitHub automatic deployment is not connected. See website/README.md.

### Version 1.4.1 - popup layout
The action popup now uses a fixed 720 CSS pixel document width rather than a viewport-relative cap. Navigation fits on one row; profile and integration panels use two-column layouts; profile editors are wider. Verified visual layout on the installed Chrome copy (Windows) and unchanged local record count. The updated ZIP contains 43 validated files. Other display sizes and a fresh unpacked install remain pending.
