# User guide

## Install
Extract `ttd-quickfill-release.zip` to a permanent local folder. In desktop Chrome, open chrome://extensions/, enable Developer mode, select Load unpacked, and choose the extracted folder with manifest.json at its root. Disable any other copy of TTD QuickFill rather than removing it; different installation paths have separate local data. Pin the extension from the Extensions menu.

## Prepare profiles
Pick any of the four dashboard categories. All share the same list of up to six pilgrims. Add each pilgrim, match their name and proof to the intended booking, and save. Field errors appear before saving. Edit or delete each profile individually. Add General Details separately. Only saved changes persist. Values are masked by default, and Show details/contact details explicitly reveals them until hidden or closed. Confirm the site requirements yourself; local validation does not guarantee TTD acceptance.

## Srivani, Srivari Seva and Group Seva preparation

Open a category tab and select **Set up plan**. Choose the applicant from your saved family profiles. For Group Seva, choose the coordinator and additional distinct members from the same local list of up to six profiles. Either reuse the shared General Details or enter category-specific contact details. Add Gothram/address when needed and optionally mark document/photo readiness. Save the plan and return to it any time. No files are stored; select them manually on the official site if requested. The checklist is not an official list of required documents or evidence of eligibility. These categories currently offer local preparation and provisional read-only recognition, not live autofill.

## Special Entry Darshan booking
Open Booking Page opens the official HTTPS portal. On that portal, open the toolbar popup and refresh its read-only recognition if needed. Review form metadata, missing fields and detected rows. Do not treat a recognized heading as a verified field mapping. On the supported Special Entry Darshan details form, select a saved pilgrim for each detected row and click QuickFill. On the official page, choose matching Gender and Photo ID Proof manually if required, then click Fill selected details. If an existing identity field conflicts, correct it or select the matching profile and retry. Review all populated fields and complete any remaining fields manually. The extension never submits a booking.

## Practice
Open practice workspace from the assistance section. QuickFill applies synthetic data to a local mock form and checks displayed values. Quick Paste copies the selected synthetic value; paste it yourself. Type Assist highlights a field, shows the expected value (sensitive values require Show value), and checks your entry. Use Previous/Next, Skip, Pause, Cancel or Restart to recover. If controls change, restart and review. Clear clipboard explicitly if desired. Real saved profiles are never used in practice.

## Live guided entry
On the recognized Special Entry Darshan details form, choose one saved profile per detected row. Select Quick Paste or Type Assist and confirm on the official page. Use Copy and focus only when you intend to paste into the highlighted field; paste manually if the site allows it. If clipboard access or paste is unavailable, switch to Type Assist, reveal the expected value if necessary, and type it yourself. Select dropdown options manually. Use Check / next after entering a value, Previous and Next to inspect other fields, or Skip to leave a field manual. Stop closes the assistant without undoing existing entries. Verify all details and website validation messages before continuing manually.

## Security and backup
Settings > Export backup: acknowledge the unencrypted file warning and download locally. Store the file privately. Settings > Restore backup: choose an existing JSON file, review validated counts, explicitly confirm replacement. Never import unknown files. Clear all booking data requires confirmation and retains preferences. Uninstalling removes that installation's local storage; exported files and OS clipboard history may survive. No extension-managed encryption.

## Troubleshooting
If the popup reports unavailable, reload the extension and official tab, retry, or manually complete the form. If data cannot be read, do not blindly clear it; restore a trusted backup or retry. Copy sanitized diagnostics in Settings if requesting support, not screenshots of revealed values. If paste fails, type manually; never bypass site restrictions. See SECURITY.md and TESTING_REPORT.md.
