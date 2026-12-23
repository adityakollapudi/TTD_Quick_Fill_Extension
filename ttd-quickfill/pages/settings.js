import { card, placeholderButton } from '../components/cards.js';
import { referenceUrl, version } from '../scripts/common.js';
export function settings(state) {
  return `<h1 class="page-title">Settings</h1>
  ${card('Appearance',`<label class="setting">Theme <select disabled aria-label="Theme"><option>Light · more coming</option></select></label>
  <label class="setting">Language <select disabled aria-label="Language"><option>English · more coming</option></select></label>
  <label class="setting">Larger text <input id="largerText" type="checkbox" ${state.largerText?'checked':''}></label>
  <label class="setting">Remember booking category <input id="rememberCategory" type="checkbox" ${state.rememberCategory?'checked':''}></label>
  <button class="secondary" data-action="reset">Restore preference defaults</button>`)}
  ${card('Privacy',`<p>Pilgrims and contact details are stored locally without encryption. Anyone with access to this Chrome profile could read them. The integration inspects field structure only on the official TTD portal.</p>
  ${placeholderButton('Clear all booking data','clear')}`)}
  ${card('About TTD QuickFill',`<p>Version ${version()} · Phase 4 preview</p><p>Independent booking preparation assistant. No affiliation with TTD or guarantee of ticket availability.</p><a href="${referenceUrl}" target="_blank" rel="noopener noreferrer">Reference website ↗</a>`)}`;
}

