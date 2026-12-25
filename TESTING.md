# Testing TTD QuickFill

## Beta checks

Run node tests/release.mjs from the repository root. Test password export, wrong-password retry, plain import and cancellation with fictional records in a fresh browser profile. Test one, three and six rows. Verify the ZIP separately against source before release.

Run the automated production regression checks from the repository root with Node.js:

```bash
node tests/preferences.mjs
node tests/booking.mjs
node tests/recognition.mjs
node tests/assistance.mjs
node tests/live-sed.mjs
node tests/security.mjs
node tests/guided.mjs
node tests/categories.mjs
node tests/experience.mjs
```

These checks cover storage, popup preferences, recognition, profile matching, field entry, connection handling and security. They use synthetic data and do not submit real bookings.

For 1.9.0, open the setup guide using a fresh extension installation or Settings. Choose Telugu or Hindi and light, dark or system theme; switch back to English, toggle compact layout and larger text, and reload the popup to verify preferences. Use Tab/Shift+Tab, Space and Enter to select controls, and Escape to dismiss a dialog. Confirm profile dropdown values remain unchanged across language switches. On a supported Special Entry Darshan details form, explicitly select three saved profiles in booking order with the checkboxes, swap two rows using the arrows, remove one selection, and ensure assistance stays disabled until each row has a distinct selected profile. A changed form or saved profile list must require fresh assignment. In Restore backup, compare record counts, optionally download the current private backup, and confirm that cancellation leaves data unchanged. Live portal compatibility still requires separate manual verification.

For 1.8.0, save two synthetic family profiles. Open Srivani and select an applicant, then open Group Seva and select a coordinator and a different additional member. Save a category-specific contact/address, reopen the popup, and verify that shared general details and the other category are unchanged. Editing or removing a member clears related readiness flags; removal also removes the reference. Export and restore a private synthetic backup and ensure both plans are preserved. Earlier v1 backups still restore, replacing all existing booking data (including category plans). On unverified categories, inspect detected metadata only; all live assistance buttons must remain disabled. The fixture has a synthetic group layout, not a verified official form.

For manual verification, load the `ttd-quickfill` folder in desktop Chrome. On the official Special Entry Darshan details page, confirm the correct row count and match each saved profile to its row. Select the matching Gender and Photo ID Proof if needed, then use QuickFill and Fill selected details. Check each field and the site's validation messages; never submit a booking as a test. Other categories are read-only.

The maintainer reported successful live use of 1.4.11. The automated checks are not a guarantee of compatibility with future portal changes.

For 1.5.0, verify one, two, three and six pilgrim rows, both General Details/Pilgrim Details section orders, and extra saved profiles. Check that each row is matched to a distinct profile and that changing the row order or count invalidates an old selection. If the Darshan Details summary displays a recognized ticket count, a mismatch must disable QuickFill. Inspect the recognized field list when the form is incomplete. The synthetic browser fixture (`tests/form-fixture.html`) also covers these layouts without connecting to the portal; no real identity data is needed.

For 1.6.0, check the on-page field results after manually confirming QuickFill: newly filled and already matched values are distinguished, while conflicts, unavailable controls, dependencies, rejected/reverted entries and detectable validation errors are reported separately. Use Stop during entry, then reopen QuickFill and confirm again; existing values must not be overwritten. Use a saved Indian address with a recognized state abbreviation (e.g., AP) and verify the expanded state. Native radio selection requires a uniquely recognized group on the verified SED form; checkboxes and unknown widgets remain manual. Never treat the result count as evidence that TTD has accepted a booking.

For 1.7.0, select each live guidance mode on the official Special Entry Darshan form with matching profiles. Quick Paste copies only on your explicit click; paste manually into the highlighted field if allowed, then check the result. Type Assist displays a masked expected value and lets you explicitly reveal it temporarily and type the value yourself. Confirm that wrong or rejected values do not advance, that choices are manual, and that Stop, tab hiding or structural changes end the session. Test clipboard denial using Type Assist; the extension does not override paste restrictions. No booking should be submitted during verification.
