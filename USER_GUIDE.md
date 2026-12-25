# User guide

## Install
Extract `ttd-quickfill-release.zip` to a permanent local folder. In desktop Chrome, open chrome://extensions/, enable Developer mode, select Load unpacked, and choose the extracted folder with manifest.json at its root. Disable any other copy of TTD QuickFill rather than removing it; different installation paths have separate local data. Pin the extension from the Extensions menu.

## Prepare profiles
Pick any of the four dashboard categories. All share the same list of up to six pilgrims. Add each pilgrim, match their name and proof to the intended booking, and save. Field errors appear before saving. Edit or delete each profile individually. Add General Details separately. Only saved changes persist. Values are masked by default, and Show details/contact details explicitly reveals them until hidden or closed. Confirm the site requirements yourself; local validation does not guarantee TTD acceptance.

Use **Setup guide** on the dashboard or in Settings to choose your appearance and language, add a pilgrim, save contact details and review your preparation. Skip or reopen it any time. Settings offer English, Telugu and Hindi core popup labels, light/dark/system themes, larger text and compact layout. Detailed diagnostics, validation messages, the practice workspace and live-page guidance remain in English.

## Srivani, Srivari Seva and Group Seva preparation

Open a category tab and select **Set up plan**. Choose the applicant from your saved family profiles. For Group Seva, choose the coordinator and additional distinct members from the same local list of up to six profiles. Either reuse the shared General Details or enter category-specific contact details. Add Gothram/address when needed and optionally mark document/photo readiness. Save the plan and return to it any time. No files are stored; select them manually on the official site if requested. The checklist is not an official list of required documents or evidence of eligibility. These categories currently offer local preparation and provisional read-only recognition, not live autofill.

## Special Entry Darshan and Arjitha Seva booking
Open Booking Page opens the official HTTPS portal. On that portal, open the toolbar popup and refresh its read-only recognition if needed. Review form metadata, missing fields and detected rows. Do not treat a recognized heading as a verified field mapping. On the supported Special Entry Darshan or Arjitha Seva details form, select a saved pilgrim for each detected row and click QuickFill. On the official page, choose matching Gender and Photo ID Proof manually if required, then click Fill selected details. If an existing identity field conflicts, correct it or select the matching profile and retry. Review all populated fields and complete any remaining fields manually. The extension never submits a booking.

On Arjitha Seva, one ticket may display multiple pilgrim rows. Assign a distinct saved pilgrim to each row. The Seva ticket count is shown separately from an explicit pilgrim count.

For multiple pilgrims, tick the saved profiles in booking order or choose each row individually. Use the up/down buttons to swap row assignments, or Clear selection to start again. Each detected row must have a distinct selected profile before any live assistance mode is enabled. Always review the selected order; no identity is inferred automatically.

## Practice
Open practice workspace from the assistance section. QuickFill applies synthetic data to a local mock form and checks displayed values. Quick Paste copies the selected synthetic value; paste it yourself. Type Assist highlights a field, shows the expected value (sensitive values require Show value), and checks your entry. Use Previous/Next, Skip, Pause, Cancel or Restart to recover. If controls change, restart and review. Clear clipboard explicitly if desired. Real saved profiles are never used in practice.

## Live guided entry
On the recognized Special Entry Darshan or Arjitha Seva details form, choose one saved profile per detected row. Select Quick Paste or Type Assist and confirm on the official page. For automatic entry, use QuickFill instead. Quick Paste requires clicking Copy and focus followed by Ctrl+V in the highlighted field, if the site allows paste. If the browser denies clipboard access, explicitly requested values can be selected temporarily for Ctrl+C; then focus the field and press Ctrl+V. If paste is unavailable, switch to Type Assist and type the value yourself. Select dropdown options manually. Use Check / next after entering a value, Previous and Next to inspect other fields, or Skip to leave a field manual. Stop closes the assistant without undoing existing entries. Verify all details and website validation messages before continuing manually.

## Security and backup
Settings > Export backup: use a unique password of 12 to 256 characters and confirm it. Keep the password separately. Plain JSON requires acknowledgement and exposes all records. Store the file privately. Settings > Restore backup: choose an existing JSON file, unlock it if prompted, review validated counts, explicitly confirm replacement. Never import unknown files. Clear all booking data requires confirmation and retains preferences. Uninstalling removes that installation's local storage; exported files and OS clipboard history may survive. No extension-managed encryption.

The restore comparison displays only aggregate counts of current and incoming pilgrims, contact details and category plans. If current records are valid, select Download current backup first to explicitly save a private, unencrypted copy before replacing them. A legacy v1 backup replaces existing data and removes any category plans that are not included.

## Troubleshooting
If the popup reports unavailable, reload the extension and official tab, retry, or manually complete the form. If data cannot be read, do not blindly clear it; restore a trusted backup or retry. Copy sanitized diagnostics in Settings if requesting support, not screenshots of revealed values. If paste fails, type manually; never bypass site restrictions. See SECURITY.md and TESTING_REPORT.md.
