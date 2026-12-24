import {card,placeholderButton} from '../components/cards.js';
import {referenceUrl,version} from '../scripts/common.js';
export function settings(state){
  return `<h1 class="page-title">Settings</h1>
  ${card('Appearance',`<label class="setting">Theme <select disabled aria-label="Theme"><option>Light - more coming</option></select></label>
  <label class="setting">Language <select disabled aria-label="Language"><option>English - more coming</option></select></label>
  <label class="setting">Larger text <input id="largerText" type="checkbox" ${state.largerText?'checked':''}></label>
  <label class="setting">Remember booking category <input id="rememberCategory" type="checkbox" ${state.rememberCategory?'checked':''}></label>
  <button class="secondary" data-action="reset">Restore preference defaults</button>`)}
  ${card('Privacy & security',`<p>Passenger names, age, gender, ID type and number, and general contact/address details are saved in this Chrome profile, not encrypted by the extension. They are accessed to manage profiles locally. The official TTD HTTPS host is inspected for form metadata. On your explicit QuickFill action, selected saved fields are entered into the recognized Special Entry Darshan form. The official site may process these values under its own policies. No extension backend receives them. Category preparation plans and readiness flags are stored locally and included in backups. No document or photo files are read. Practice uses synthetic details.</p>
  <p>Uninstalling removes extension-local storage. Exported JSON and clipboard contents may remain outside the extension.</p>
  <p>Export creates an unencrypted personal-data file. Keep it private; do not upload it. Import replaces all booking records only after validation and confirmation.</p>
  <div class="actions"><button class="secondary" data-action="backup">Export backup</button><button class="secondary" data-action="restore">Restore backup</button></div>
  ${placeholderButton('Clear all booking data','clear')}
  <p>Diagnostic mode is local to this popup, with fixed error codes only.</p><button class="secondary" data-action="diagnostic">Copy sanitized diagnostics</button><pre id="diagnostic-preview" hidden></pre>`)}
  ${card('About TTD QuickFill',`<p>Version ${version()} - Special Entry Darshan assistance and category preparation</p><p>Independent booking preparation assistant. No affiliation with TTD or guarantee of ticket availability.</p><a href="${referenceUrl}" target="_blank" rel="noopener noreferrer">Reference website</a>`)}`;
}
