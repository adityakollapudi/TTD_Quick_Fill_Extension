import {generalFields,pilgrimFields,proofs,genders} from '../scripts/validation.js';
import * as storage from '../storage/storage.js';
import {notify} from '../scripts/common.js';
import {localizeStatic,t} from '../scripts/uiLocale.js';
const options={gender:genders,idProofType:proofs};
const types={age:'number',idProofNumber:'password',mobileNumber:'password',email:'password'};
function field([key,label]){
  const type=types[key]||'text';
  const control=options[key]?`<select name="${key}"><option value="">Choose.</option>${options[key].map(v=>'<option value="'+v+'">'+v+'</option>').join('')}</select>`:
    `<input autocomplete="off" name="${key}" type="${type}" ${type==='password'?'data-secret="true"':''} maxlength="150">`;
  return `<label>${label}${key==='gothram'?' (optional)':''}${control}<small class="danger" id="error-${key}"></small></label>`;
}
export function openEditor(action,record,refresh){
  if(document.querySelector('dialog[open]'))return;
  const removal=action==='delete'||action==='clear',general=action==='general';
  const titles={add:'Add Pilgrim',edit:'Edit Pilgrim',general:'General Details',delete:'Delete pilgrim?',clear:'Clear all booking data?'};
  if(!Object.hasOwn(titles,action))return;
  const dialog=document.createElement('dialog');dialog.setAttribute('aria-labelledby','editor-title');
  const fields=general?generalFields:pilgrimFields;
  dialog.innerHTML=`<form novalidate autocomplete="off"><h2 id="editor-title">${titles[action]}</h2>
  ${removal?'<p id="question"></p>':`<p class="muted">Local format checks only; TTD eligibility and acceptance are unverified. Saved locally without encryption.</p>
  <div class="editor-fields">${Object.entries(fields).map(field).join('')}</div><button type="button" id="reveal">Show sensitive values</button>`}
  <p role="alert" class="danger"></p><div class="controls"><button type="button" id="cancel">Cancel</button>
  ${removal?'':'<button type="button" id="empty">Clear form</button>'}<button class="primary" type="submit">${removal?'Delete':'Save'}</button></div></form>`;
  document.body.append(dialog);localizeStatic(dialog);
  const form=dialog.querySelector('form'),alert=form.querySelector('[role=alert]'),cancel=form.querySelector('#cancel');
  cancel.onclick=()=>dialog.close();dialog.onclose=()=>{for(const e of form.querySelectorAll('input'))e.value='';dialog.remove();};
  if(removal){
    form.querySelector('#question').textContent=action==='delete'?'Remove this pilgrim from every booking category? General details will stay saved.':'This removes all pilgrims, general details and category preparation plans. Preferences remain saved.';
  }else{
    for(const key of Object.keys(fields)){
      const input=form.elements.namedItem(key);input.value=record?.[key]??(key==='country'?'India':'');input.required=key!=='gothram';input.setAttribute('aria-describedby','error-'+key);
    }
    const reveal=form.querySelector('#reveal'),secrets=[...form.querySelectorAll('[data-secret]')];
    reveal.onclick=()=>{const showing=secrets.some(e=>e.type==='text');for(const input of secrets)input.type=showing?'password':'text';reveal.textContent=t(showing?'Show sensitive values':'Hide sensitive values');};
    form.querySelector('#empty').onclick=()=>{form.reset();if(general)form.elements.namedItem('country').value='India';for(const input of secrets)input.type='password';reveal.textContent=t('Show sensitive values');showErrors({});};
  }
  function showErrors(errors){
    alert.textContent='';
    for(const input of form.querySelectorAll('[name]')){const error=errors[input.name]||'';form.querySelector('#error-'+input.name).textContent=error;input.setAttribute('aria-invalid',String(Boolean(error)));}
    form.querySelector('[aria-invalid=true]')?.focus();
  }
  let pending=false;
  dialog.oncancel=e=>{if(pending)e.preventDefault();};
  form.onsubmit=async event=>{
    event.preventDefault();if(pending)return;
    const data=Object.fromEntries(new FormData(form));pending=true;showErrors({});
    for(const control of form.elements)control.disabled=true;
    alert.textContent=removal?'Removing.':'Saving.';
    try{
      const tasks={add:()=>storage.addPilgrim(data),edit:()=>storage.updatePilgrim(record.id,data,record.updatedAt),general:()=>storage.saveGeneralDetails(data,record??null),delete:()=>storage.deletePilgrim(record.id,record.updatedAt),clear:()=>storage.clearPassengerData()};
      const saved=await tasks[action]();dialog.close();refresh(saved);notify(removal?'Booking data removed.':'Changes saved.');
    }catch(error){pending=false;for(const control of form.elements)control.disabled=false;showErrors(error instanceof storage.BookingError?error.fields:{});alert.textContent=error instanceof storage.BookingError?error.message:'Could not update local storage. Please retry.';}
  };
  dialog.showModal();if(removal)cancel.focus();
}
