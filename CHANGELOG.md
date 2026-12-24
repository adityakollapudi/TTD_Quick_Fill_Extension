# Changelog

## 1.8.0 - unreleased
- Add separate local preparation plans for Srivani, Srivari Seva and Group Seva, with a reusable applicant, group members, optional category-specific contact/address and document/photo readiness checklist.
- Preserve existing shared profiles and legacy backups. Category plans are included in validated backups; deleting or editing referenced pilgrims updates or clears readiness as appropriate.
- Separate provisional category recognition adapters and applicant/address/file-control metadata from Special Entry Darshan; no new live writing routes, permissions, document access or upload.

## 1.7.0 - unreleased
- Enable live Quick Paste and Type Assist on the verified Special Entry Darshan details form, alongside existing QuickFill.
- Guide one selected profile field at a time with highlighted controls, explicit clipboard copy, manual typing/choices, progress, validation, previous/next/skip and mode switching.
- Mask sensitive values, require an explicit reveal or copy, and clear assistance state upon stop, tab hiding, page change or timeout. Never intercept paste or simulate typing. Unsupported controls remain manual; no new permissions or live routes.

## 1.6.0 - unreleased
- Verify entered values and available browser validation signals; display per-field results without exposing saved values in the report.
- Support unique native select choices and isolated, explicitly recognized native radio groups for stored gender and document type; leave unknown controls and unrelated checkboxes manual.
- Respect country-to-state and proof-to-ID dependencies without accepting replaced controls or incompatible existing identities. Expand known Indian state abbreviations during entry, not in storage.
- Add a Stop control to the on-page assistant; restart requires explicit confirmation and preserves existing values. No additional live routes or permissions.

## 1.5.0 - unreleased
- Recognize up to six independent pilgrim rows in tables, explicit groups, indexed fields and semantic row containers.
- Detect ticket-count mismatches when the booking summary exposes an identifiable count; reject ambiguous row boundaries and invalidate stale row selections after structural changes.
- Show row recognition diagnostics and distinguish saved profiles from detected form rows. Live filling remains restricted to the verified Special Entry Darshan details route, with explicit profile selection and confirmation.

## 1.4.11 - 24 December 2026
- Main extension supports the Special Entry Darshan details form with explicit profile selection and on-page confirmation.
- Recognize pilgrim and general fields, preserve existing values, and report identity conflicts rather than silently skipping rows.
- Manually select matching Gender and Photo ID Proof if necessary; ID number entry depends on the accepted proof.
- Maintainer reported successful live use; automated regression suites passed. No automatic booking or payment.

## 1.4.1 preview - layout update
- Fixed width sizing feedback in the toolbar popup; 720px wide dashboard, horizontal navigation, side-by-side profiles and larger editors.
- Rebuilt ZIP and updated the distribution site. No permission, storage or live autofill changes.

## 1.4.0 preview — Phase 6
- Coalesce popup recognition requests and suspend hidden-view scans.
- Reduce redundant redraws; improve dashboard order, width and guidance.
- Fix guided progress after changing earlier completed fields and clipboard button reference.
- Add regression assertion; release ZIP, installation guide, audit and test report.
- No live data entry, booking submission, payment or security-control automation.

## 1.3.0 — Phase 5
Trusted local storage, message validation, default masking, local backups, conflict-safe storage, diagnostics and practice cleanup.
## 1.2.0 — Phase 4
Synthetic QuickFill, Quick Paste and Type Assist practice workspace. Live writes gated.
## 1.1.0 — Phase 3
Read-only official portal detection and provisional field metadata.
## Phase 2
Local pilgrim and general-detail management.
## 1.0.0 — Phase 1
Manifest V3 foundation, popup navigation, settings and branding.

## 1.4.2 preview - 24 December 2026
- Main extension: recognize observed SED route and heading, five general fields and one unambiguous flat pilgrim row; support either section order.
- Explicit per-row selection and user-triggered QuickFill on the exact SED details route. Check mapping again, preserve existing fields, and never submit. Native controls only; unsupported dropdowns require manual completion.
- Synthetic regression passed; live browser and TTD DOM verification pending.

## 1.4.3 preview - 24 December 2026
- Reconnect the main extension to already-open official booking tabs through isolated-world script probing and narrowly scoped reattachment. The page is not refreshed.
- Distinguish browser access denial, attachment failure, scan failure, unsupported metadata and storage failures in the popup.
- Bind explicit SED QuickFill to the scanned document when the browser provides a document ID. No additional host origins are authorized.
- The seven Node suites pass; a real logged-in TTD browser session is still needed to verify the reconnect and portal controls.
