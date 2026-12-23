import {generalFields,pilgrimFields,proofs,genders} from '../scripts/validation.js';
import * as storage from '../storage/storage.js';
import {notify} from '../scripts/common.js';

const options = {gender:genders,idProofType:proofs};
const types = {age:'number',idProofNumber:'password',mobileNumber:'tel',email:'email'};

function field([key,label]) {
  const control = options[key]
    ? `<select name="${key}"><option value="">Choose…</option>${options[key].map(v=>'<option>'+v+'</option>').join('')}</select>`
    : `<input autocomplete="off" name="${key}" type="${types[key] || 'text'}" maxlength="150">`;
  return `<label>${label}${key==='gothram'?' (optional)':''}${control}
    <small class="danger" id="error-${key}"></small></label>`;
}

export function openEditor(action,record,refresh) {
  const removal = action==='delete' || action==='clear';
  const general = action==='general';
  const titles = {add:'Add Pilgrim',edit:'Edit Pilgrim',general:'General Details',
    delete:'Delete pilgrim?',clear:'Clear all booking data?'};
  const dialog = document.createElement('dialog');
  dialog.setAttribute('aria-labelledby','editor-title');
  const fields = general ? generalFields : pilgrimFields;
  dialog.innerHTML = `<form novalidate autocomplete="off">
    <h2 id="editor-title">${titles[action]}</h2>
    ${removal ? '<p id="question"></p>' : `
      <p class="muted">Saved on this device without encryption. Use only on a private Chrome profile.</p>
      <div class="editor-fields">${Object.entries(fields).map(field).join('')}</div>
      ${general?'':'<button type="button" id="reveal">Show ID number</button>'}
    `}
    <p role="alert" class="danger"></p>
    <div class="controls"><button type="button" id="cancel">Cancel</button>
    ${removal?'':'<button type="button" id="empty">Clear form</button>'}
    <button class="primary" type="submit">${removal?'Delete':'Save'}</button></div>
  </form>`;
  document.body.append(dialog);
  const form = dialog.querySelector('form');
  const alert = form.querySelector('[role=alert]');
  const cancel = form.querySelector('#cancel');
  cancel.onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  if (removal) {
    form.querySelector('#question').textContent = action==='delete'
      ? 'Remove '+record.name+' from every booking category? General details will stay saved.'
      : 'This removes all pilgrims and general details across all categories. Preferences will stay saved.';
  } else {
    for (const key of Object.keys(fields)) {
      const input = form.elements.namedItem(key);
      input.value = record?.[key] ?? (key==='country'?'India':'');
      input.required = key!=='gothram';
      input.setAttribute('aria-describedby','error-'+key);
    }
    const reveal = form.querySelector('#reveal');
    if (reveal) reveal.onclick = () => {
      const id = form.elements.namedItem('idProofNumber');
      id.type = id.type==='password'?'text':'password';
      reveal.textContent = id.type==='password'?'Show ID number':'Hide ID number';
    };
    form.querySelector('#empty').onclick = () => {
      form.reset();
      if (general) form.elements.namedItem('country').value='India';
      else if (form.elements.namedItem('idProofNumber').type==='text') reveal.click();
      showErrors({});
    };
  }
  function showErrors(errors) {
    alert.textContent='';
    for (const input of form.querySelectorAll('[name]')) {
      const error = errors[input.name] || '';
      form.querySelector('#error-'+input.name).textContent = error;
      input.setAttribute('aria-invalid',String(Boolean(error)));
    }
    form.querySelector('[aria-invalid=true]')?.focus();
  }
  let pending=false;
  dialog.oncancel = e => { if (pending) e.preventDefault(); };
  form.onsubmit = async event => {
    event.preventDefault();
    if (pending) return;
    const data = Object.fromEntries(new FormData(form));
    pending=true;
    showErrors({});
    for (const control of form.elements) control.disabled=true;
    alert.textContent = removal?'Removing…':'Saving…';
    try {
      const tasks = {
        add:()=>storage.addPilgrim(data), edit:()=>storage.updatePilgrim(record.id,data),
        general:()=>storage.saveGeneralDetails(data), delete:()=>storage.deletePilgrim(record.id),
        clear:()=>storage.clearPassengerData()
      };
      const saved = await tasks[action]();
      dialog.close();
      refresh(saved);
      notify(removal?'Booking data removed.':'Changes saved.');
    } catch (error) {
      pending=false;
      for (const control of form.elements) control.disabled=false;
      showErrors(error.fields || {});
      alert.textContent = error instanceof storage.BookingError ? error.message : 'Could not update local storage. Please retry.';
    }
  };
  dialog.showModal();
  if (removal) cancel.focus();
}
