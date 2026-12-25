# TTD QuickFill

**2.0.0 beta** | [Release notes](CHANGELOG.md)

For three tickets, assign three different saved pilgrims in row order. Review each person before continuing. In Settings, export a password-protected backup before updating. Saved browser records remain unencrypted.

A lightweight Chrome extension designed to simplify passenger information entry during Tirumala Tirupati Devasthanams (TTD) online bookings.

TTD QuickFill allows users to prepare pilgrim information in advance, manage passenger profiles, and assist with repetitive form entry while keeping the booking process under their control.

[Download Extension](https://ttd-quickfill-sandy.vercel.app/#download) · [Official Project Website](https://ttd-quickfill-sandy.vercel.app/) · [Report an Issue](https://github.com/adityakollapudi/TTD_Quick_Fill_Extension/issues)

---

## Features

- **Pilgrim Management:** Add, edit, delete and manage pilgrim profiles.
- **General Details:** Save frequently used contact and address information.
- **QuickFill:** Assist with entering saved information into recognized booking fields.
- **Quick Paste:** Quickly access and paste saved passenger information.
- **Type Assist:** Assist with manual form entry.
- **Privacy Controls:** Mask sensitive identity information by default.
- **Backup and Restore:** Export and import passenger profiles using local JSON files.
- **Practice Mode:** Familiarize yourself with form-entry assistance without making an actual booking.
- **Diagnostic Tools:** Access privacy-conscious troubleshooting information.
- **Modern Interface:** A spacious, organized dashboard with easy navigation.
- **Local Storage:** Passenger information is designed to remain within the browser.

## Installation

### Install from the project website

1. Visit [TTD QuickFill](https://ttd-quickfill-sandy.vercel.app/).
2. Download the latest extension ZIP file.
3. Extract the downloaded ZIP file.
4. Open Google Chrome.
5. Navigate to `chrome://extensions/`.
6. Enable **Developer mode** in the top-right corner.
7. Click **Load unpacked**.
8. Select the extracted folder containing `manifest.json`.
9. Click the Extensions icon in the Chrome toolbar.
10. Pin TTD QuickFill for easy access.

The extension is distributed through manual installation. Chrome Web Store availability is not currently confirmed.

### Install from GitHub

Clone the repository:

```bash
git clone https://github.com/adityakollapudi/TTD_Quick_Fill_Extension.git
```

Navigate to the project directory:

```bash
cd TTD_Quick_Fill_Extension
```

Open `chrome://extensions/`, enable Developer mode, click **Load unpacked**, and select the `ttd-quickfill` directory.

No dependency installation or build process is required to load the extension.

## Supported live booking forms

The beta supports user-triggered data entry on the official Special Entry Darshan and Arjitha Seva pilgrim-details routes. Arjitha Seva compatibility has been tested using synthetic forms and awaits live verification. Select the saved pilgrim for each recognized row, then click QuickFill. On the TTD page, select the matching Gender and Photo ID Proof manually if required, then click **Fill selected details**. Existing conflicting identity values pause the whole pilgrim row; choose the matching profile or correct the form before retrying. Review all fields and validation messages before continuing manually. Other booking categories remain read-only. Quick Paste and Type Assist are also available on supported details forms.

## How to Use

### 1. Set Up General Details

Open TTD QuickFill and enter your frequently used information:

- Mobile number
- Email address
- Country
- State
- City
- Pincode
- Gothram

Save the information for future use.

### 2. Add Pilgrims

Navigate to the Pilgrims section and select **Add Pilgrim**.

Enter the required passenger information:

- Full name
- Age
- Gender
- ID proof type
- ID proof number

Save the pilgrim profile. Repeat the process for additional passengers.

### 3. Select a Booking Category

The extension interface provides the following booking categories:

| Category | Purpose |
|---|---|
| Pilgrim Booking | Darshan-related bookings |
| Srivani | SRIVANI-related bookings |
| Srivari Seva | Individual seva-related services |
| Group Seva | Group seva-related services |

Form-entry compatibility depends on the current TTD website structure and recognized fields.

### 4. Open the TTD Booking Website

Visit the official TTD booking portal:

https://ttdevasthanams.ap.gov.in/

Complete the required login and verification steps manually. Navigate to the relevant booking form.

### 5. Use Form-Entry Assistance

Open TTD QuickFill while viewing the booking form.

**QuickFill**

On Special Entry Darshan or Arjitha Seva, assign a saved profile to each form row. Click QuickFill, select matching Gender and Photo ID Proof manually if needed, then click Fill selected details on the page. Review all populated information before proceeding.

**Quick Paste**

Available with synthetic values in the built-in practice workspace, not on the live booking form.

**Type Assist**

Available in synthetic practice only; live fields that cannot be filled must be entered manually.

Always verify passenger information before continuing with the booking.

### 6. Complete Your Booking

Complete all remaining verification, payment and submission steps manually on the official TTD website.

TTD QuickFill does not guarantee ticket availability or successful bookings.

## Practice Mode

Practice Mode provides an environment for familiarizing yourself with the extension's form-entry assistance.

Use it to understand the workflow before attempting a real booking. Practice Mode does not create actual TTD reservations.

## Backup and Restore

Passenger profiles can be backed up using the extension's backup functionality.

To create a backup:

1. Open Settings.
2. Navigate to the backup and restore section.
3. Export your saved information as a JSON file.
4. Store the file in a secure location.

To restore a backup, select the import option, choose a valid backup file and review the confirmation before replacing existing information.

**Warning:** Exported backup files may contain sensitive personal information. Do not share them publicly or upload them to GitHub.

## Privacy and Security

TTD QuickFill is designed with a local-first approach to passenger information management.

- Passenger information is stored using Chrome's local extension storage.
- Sensitive identity information is masked by default.
- Users can explicitly reveal sensitive information when required.
- Backup and restore operations are user-controlled.
- Diagnostic information is designed to exclude personal passenger details.
- Runtime communication and storage records are subject to validation.
- Extension permissions are limited to required functionality.
- OTPs, passwords, CAPTCHA responses and payment credentials are not intended to be stored.

Chrome local storage should not be considered an encrypted password vault. Anyone with sufficient access to your browser profile or device may potentially access stored information.

Read the complete [Privacy Policy](https://ttd-quickfill-sandy.vercel.app/privacy.html) and [Security Documentation](SECURITY.md).

## Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Extension interface |
| CSS3 | Styling and responsive layouts |
| Vanilla JavaScript | Application logic |
| Chrome Manifest V3 | Extension architecture |
| Chrome Storage API | Local data persistence |
| Chrome Runtime Messaging API | Internal communication |
| Chrome Content Scripts | Booking form interaction |
| Chrome Service Worker | Background extension operations |
| MutationObserver | Dynamic form detection |
| Node.js | Automated development tests |
| Vercel | Project website and extension distribution |
| GitHub | Source code and version control |

## Architecture

```text
Popup Interface
      |
      +-- Passenger Management
      +-- General Details
      +-- Settings and Privacy
      |
      +-- Local Storage
      |
      +-- Runtime Messaging
              |
        Service Worker
              |
        Content Scripts
              |
        Form Detection
              |
        Data-Entry Assistance
              |
        TTD Booking Website
```

The extension separates its user interface, storage management, background operations, validation and website interaction into modular components.

## Project Structure

```text
TTD_Quick_Fill_Extension/
|
|-- ttd-quickfill/
|   |-- manifest.json
|   |-- assets/
|   |-- background/
|   |-- components/
|   |-- pages/
|   |-- popup/
|   |-- practice/
|   |-- scripts/
|   |-- storage/
|
|-- tests/
|-- website/
|   |-- assets/
|   |-- downloads/
|   |-- index.html
|   |-- privacy.html
|   |-- styles.css
|   |-- vercel.json
|
|-- README.md
|-- CHANGELOG.md
|-- USER_GUIDE.md
|-- PRIVACY_POLICY.md
|-- SECURITY.md
|-- TESTING.md
|-- TESTING_REPORT.md
```

## Local Development

### Requirements

- Google Chrome
- Git
- Node.js for automated tests
- A code editor such as Visual Studio Code

Clone the repository and load the `ttd-quickfill` directory as an unpacked Chrome extension.

After making changes:

1. Open `chrome://extensions/`.
2. Locate TTD QuickFill.
3. Click the reload button.
4. Reopen the extension.
5. Test the updated functionality.

When modifying content scripts, refresh the target webpage after reloading the extension.

## Testing

The project includes automated tests and local form fixtures covering application behavior, preferences, form-entry assistance and security-related functionality.

Example test commands:

```bash
node tests/assistance.mjs
node tests/preferences.mjs
node tests/security.mjs
```

Refer to [TESTING.md](TESTING.md) for complete testing instructions and [TESTING_REPORT.md](TESTING_REPORT.md) for documented results.

Testing should not involve submitting actual TTD bookings.

## Troubleshooting

| Problem | Solution |
|---|---|
| Extension is not visible | Pin it using the Chrome Extensions menu. |
| Extension fails to load | Select the folder containing `manifest.json`. |
| QuickFill is unavailable | Verify that you are on a supported booking form. |
| Form fields are not recognized | Refresh the page or use manual entry assistance. |
| Recent code changes are not visible | Reload the extension and refresh the webpage. |
| Backup import fails | Verify that the file is a valid TTD QuickFill backup. |
| Passenger information is masked | Use the available Show/Hide privacy controls. |

## Limitations

- TTD website updates may affect form recognition.
- Not every booking form or category is guaranteed to support automatic field mapping.
- The extension does not bypass virtual queues, CAPTCHA or OTP verification.
- It does not automate payments or final booking submission.
- It does not guarantee ticket availability.
- Users are responsible for verifying all passenger information before submission.

## Contributing

Contributions, bug reports and feature suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make and test your changes.
4. Commit your changes.
5. Submit a pull request.

Do not include real passenger information, identity documents, credentials, tokens or personal backup files in contributions.

Report issues through [GitHub Issues](https://github.com/adityakollapudi/TTD_Quick_Fill_Extension/issues).

## Documentation

- [User Guide](USER_GUIDE.md)
- [Privacy Policy](PRIVACY_POLICY.md)
- [Security Documentation](SECURITY.md)
- [Testing Guide](TESTING.md)
- [Testing Report](TESTING_REPORT.md)
- [Changelog](CHANGELOG.md)

## Disclaimer

TTD QuickFill is an independent software project and is not affiliated with, endorsed by or operated by Tirumala Tirupati Devasthanams (TTD).

The extension is intended to assist users with passenger information management and repetitive data entry. Users must comply with the official TTD website's terms and booking policies.

---

**TTD QuickFill — Prepare in advance. Enter information efficiently. Stay in control.**