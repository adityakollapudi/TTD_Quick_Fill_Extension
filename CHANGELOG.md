# Changelog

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
