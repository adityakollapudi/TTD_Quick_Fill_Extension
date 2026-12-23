export function card(title, content, extra = '') {
  return `<section class="card"><div class="card-title"><h2>${title}</h2>${extra}</div>${content}</section>`;
}
export function placeholderButton(label, action, primary = false) {
  return `<button type="button" class="${primary?'primary':'secondary'}" data-action="${action}">${label}</button>`;
}
