# Testing TTD QuickFill

Run the automated production regression checks from the repository root with Node.js:

```bash
node tests/preferences.mjs
node tests/booking.mjs
node tests/recognition.mjs
node tests/assistance.mjs
node tests/live-sed.mjs
node tests/security.mjs
```

These checks cover storage, popup preferences, recognition, profile matching, field entry, connection handling and security. They use synthetic data and do not submit real bookings.

For manual verification, load the `ttd-quickfill` folder in desktop Chrome. On the official Special Entry Darshan details page, confirm the correct row count and match each saved profile to its row. Select the matching Gender and Photo ID Proof if needed, then use QuickFill and Fill selected details. Check each field and the site's validation messages; never submit a booking as a test. Other categories are read-only.

The maintainer reported successful live use of 1.4.11. The automated checks are not a guarantee of compatibility with future portal changes.
