# Phase 5 security, privacy and reliability audit (v1.3.0)

This is a source and functional audit, not a penetration test or security certification. Live form writing is limited to an explicit user action on the exact supported Special Entry Darshan or Arjitha Seva details route with a complete runtime mapping; mapped native controls and recognized dropdowns only, no automatic submission.

## Initial findings and changes

| Risk | Change | Residual limitation |
| --- | --- | --- |
| Contact details visible; names and document tails in dashboard | Mask contact/address fields, display numbered pilgrim labels, explicit reveal and reset on navigation/visibility change; render profile values with textContent | Revealed values and editor contents remain visible until hidden; age/gender, state/country and document type remain visible by design |
| Storage validation only checked array/version | Strict version-1 shape, bounded fields, IDs, timestamps, record/duplicate checks; unknown versions rejected without rewriting | Format checks do not verify identities or TTD eligibility |
| Silent ID normalization | Preserve typed ID and mobile strings, normalize only for duplicate comparison and format checks | Older saved values previously normalized cannot be reconstructed |
| Stale editor or restore writes | Serialized Web Locks; editor checks updatedAt/general snapshot; restore compares raw snapshot before atomic replacement | Concurrent open views must be reopened to refresh; same-millisecond timestamp is possible |
| Untrusted runtime messages | Exact allowed types and payload keys; extension sender and top frame/origin checks; response metadata allowlist and bounded rows; active tab rechecked | Compromised extension/browser or official page can still report misleading metadata; only the trusted extension popup may request a live fill; the content script rechecks route, structure and fields |
| Untrusted text in rendering | Personal values inserted with textContent; page report fields restricted to static allowlists and escaped before rendering; static templates only | No independent XSS penetration testing |
| Excessive observer scope | Scope rich attribute monitoring to detected sections and heading ancestry; discovery uses child/text changes in main/body when form sections absent; 250 ms debounce; pagehide disconnect | Discovery can observe busy pages; refresh manually after route changes not caught |
| Workflow generation races | Check generation before applying async field status; invalidation discards references; pause on hidden page; guarded clipboard actions; explicit clear clipboard | Clipboard is OS-managed and can persist in clipboard history. No automatic erasure of other clipboard contents |
| Unbounded raw errors | Local in-memory allowlisted error codes/timestamps; sanitized report copy only | Session diagnostic log is intentionally short and does not diagnose every browser error |

## Permissions

| Manifest entry | Purpose |
| --- | --- |
| storage | Persist booking and UI preferences locally |
| scripting | Reattach packaged scripts in the extension isolated world and scan or perform an explicitly requested SED fill, only on the existing official host permission and top document |
| https://ttdevasthanams.ap.gov.in/* (host permission and content-script match) | Inspect only official origin, query permitted active-tab URL and exchange read-only metadata and explicitly selected SED field values only after user action |
| Service worker | Validate messages and route active-tab scans; request trusted-context storage access |
| Minimum Chrome 102 | StorageArea.setAccessLevel support |
| CSP | Packaged script only, no objects, no base override, no extension-page network connections |

No tabs, activeTab, cookies, history, clipboard, downloads, all-host or external messaging permissions. The current SED build declares two packaged, data-free QuickFill helper modules as web-accessible only to the official TTD origin. Clipboard writes require explicit user actions; local download uses a Blob link. No third-party scripts or dependencies. Chrome API connections are extension-internal. Trusted-context restriction is requested on worker start and before popup/backup access. It is not encryption.

## Storage schema

Chrome local keys:
- preferences: category from the four local categories, rememberCategory boolean, largerText boolean.
- booking: version 1; ordered pilgrims array (max 6); generalDetails object or null.
- Pilgrim fields: id (UUID), createdAt/updatedAt (timestamp), name, age (integer), gender, idProofType, idProofNumber. All non-age fields strings.
- General fields: mobileNumber, email, country, state, city, pincode, gothram (strings; Gothram optional content but key present).
- No workflow, OTP, payment, password or CAPTCHA fields. Unknown keys and versions rejected.
- Legacy valid v1 data reads unchanged; no destructive migration. Future version adapters must be explicitly implemented and tested before changes. Invalid data is not auto-deleted: restore a validated backup or explicitly clear booking data.

## Backup and recovery
Settings > Export backup / Restore backup opens a dedicated extension tab; it stays available while using the file chooser. Export defaults to password protection. Plain JSON exposes all records. Encrypted files use Web Crypto AES-256-GCM with a random 12-byte IV and PBKDF2-SHA256 with 600,000 iterations and a random 16-byte salt. The password cannot be recovered. Encrypted input is limited to 96 KiB. Backup envelope contains format "ttd-quickfill-backup", version 1 and booking object only. Input limit 64 KiB. Restore validates JSON and checks fields, version, duplicates and record bounds before showing counts; user must check confirmation and choose Replace booking data. The stored snapshot is compared before writing. Import never uploads files; it leaves preferences unchanged. On corrupt or unsupported data export is blocked, but validated restore or confirmed clear is available when secure storage access succeeds. Preserve any existing known-good backup separately.

Clear All Booking Data requires a separate explicit confirmation and removes only the booking key. Removing the extension normally removes its local storage; any downloaded backups, device backups, clipboard data or screenshots may remain outside the extension.

## Security model and limitations

Encryption applies only to protected exports. Full values remain in Chrome local storage; anyone with access to the profile, compromised browser/OS, backups or developer tools may access them. Masking is not access control. Never share backup files. No password or backup key is persisted by QuickFill. Real TTD form selectors and eligibility checks remain provisional. Live data entry is restricted to explicit user-triggered QuickFill on the supported Special Entry Darshan and Arjitha Seva details forms. No CAPTCHA, OTP, payment, queue bypass or submission automation. No independent penetration test, production security guarantee, browser stress benchmark or cross-browser security audit.

References: Chrome developer documentation:
- https://developer.chrome.com/docs/extensions/reference/api/storage
- https://developer.chrome.com/docs/extensions/develop/concepts/messaging
