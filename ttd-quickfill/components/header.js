import {getLanguage} from '../scripts/uiLocale.js';
export function header() {
  return `<header><img src="../assets/icons/icon48.png" width="38" height="38" alt="">
  <div class="brand"><strong>TTD QuickFill</strong><small>Darshan preparation</small></div>
  <button class="icon-button" data-action="language" aria-label="Language settings">${getLanguage().toUpperCase()}</button>
  <button class="icon-button" data-route="settings" aria-label="Settings">⚙</button></header>`;
}
