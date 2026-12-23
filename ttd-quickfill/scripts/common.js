export const bookingUrl = 'https://ttdevasthanams.ap.gov.in/';
export const referenceUrl = 'https://www.ttddarshanautofill.com/';
export const categories = {
  pilgrim: 'Pilgrim Booking',
  srivani: 'Srivani',
  srivari: 'Srivari Seva',
  group: 'Group Seva'
};
let timer;
export function notify(message) {
  clearTimeout(timer);
  if(message) timer=setTimeout(()=>notify(""),3500);
  document.querySelector('#status').textContent = message;
}
export function futureFeature(name, phase) {
  notify(name + ' will be available in Phase ' + phase + '. No data was changed.');
}
export function version() {
  return chrome.runtime.getManifest().version;
}
// Reserved for explicitly user-triggered requests to future extension components.
// No listener or content script is registered in Phase 1.
export function sendExtensionMessage(type, payload = {}) {
  return chrome.runtime.sendMessage({ type, payload });
}
