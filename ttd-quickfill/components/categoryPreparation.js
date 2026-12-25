import {categoryAdapter,categoryProfile,defaultCategoryProfile,categoryReadiness} from '../scripts/categoryProfiles.js';
import {generalFields,validate} from '../scripts/validation.js';
import {saveCategoryProfile} from '../storage/storage.js';
import {localizeStatic,t} from '../scripts/uiLocale.js';
export function categoryPreparation(id,booking){
 const adapter=categoryAdapter(id);if(!adapter)return '';
 const plan=categoryProfile(booking,id);
 const items=categoryReadiness(booking,id);
 return `<section class="card"><div class="card-title"><h2>${t(adapter.label)} ${t('preparation')}</h2><button class="secondary" data-action="category-profile">${plan?'Edit plan':'Set up plan'}</button></div>
 <p>Local preparation only. Live entry is not verified for this category.</p>
 <dl><dt>${adapter.role}</dt><dd>${plan?.applicantId?'Selected':'Not selected'}</dd>${adapter.group?`<dt>Additional members</dt><dd>${plan?.memberIds.length??0}</dd>`:''}<dt>Contact source</dt><dd>${plan?.contact?'Category-specific':'Shared general details'}</dd></dl>
 <ul>${items.map(i=>`<li>${t(i.ready?'Ready':'Not set')} - ${t(i.label)}</li>`).join('')}</ul>
 <p class="muted">This is a preparation checklist, not confirmation of TTD requirements or eligibility. Select any requested documents or photos manually on the official site.</p></section>`;
}
export function openCategoryEditor(id,booking,refresh){
 const adapter=categoryAdapter(id);if(!adapter||document.querySelector('dialog[open]'))return;
 const previous=categoryProfile(booking,id),plan=previous??defaultCategoryProfile();
 const dialog=document.createElement('dialog');dialog.setAttribute('aria-labelledby','category-editor-title');
 dialog.innerHTML=`<form novalidate autocomplete="off"><h2 id="category-editor-title">${t(adapter.label)} ${t('preparation')}</h2>
 <label>${adapter.role}<select name="applicant"><option value="">Not selected</option></select></label>
 ${adapter.group?'<fieldset><legend>Additional members</legend><div id="category-members"></div></fieldset>':''}
 <label><input type="checkbox" name="custom"> Use category-specific contact details</label>
 <div id="category-contact" class="editor-fields" hidden>${Object.entries(generalFields).map(([k,label])=>`<label>${label}<input name="${k}" maxlength="150" type="password" data-secret autocomplete="off"></label>`).join('')}</div>
 <label>Address (optional)<input name="address" maxlength="250" type="password" data-secret autocomplete="off"></label>
 <button type="button" id="reveal">Show sensitive values</button>
 <label><input type="checkbox" name="documentReady"> Document ready for manual selection</label>
 <label><input type="checkbox" name="photoReady"> Photo ready for manual selection</label>
 <p class="muted">Files are not stored or uploaded. Changing the selected people clears earlier document/photo readiness.</p>
 <p role="alert" class="danger"></p><div class="controls"><button type="button" id="cancel">Cancel</button><button type="submit" class="primary">Save plan</button></div></form>`;
 document.body.append(dialog);localizeStatic(dialog);
 const form=dialog.querySelector('form'),get=k=>form.elements.namedItem(k),members=dialog.querySelector('#category-members'),alert=dialog.querySelector('[role=alert]');
 booking.pilgrims.forEach((p,i)=>{
   const label=t('Pilgrim')+' '+(i+1)+' - '+p.age+' '+t('yrs')+' · '+t(p.gender);
   const option=document.createElement('option');option.value=p.id;option.textContent=label;get('applicant').append(option);
   if(members){const row=document.createElement('label'),c=document.createElement('input');c.type='checkbox';c.name='member';c.value=p.id;c.checked=plan.memberIds.includes(p.id);row.append(c,document.createTextNode(' '+label));members.append(row);}
 });
 get('applicant').value=plan.applicantId??'';
 function filterMembers(){for(const c of form.querySelectorAll('[name=member]')){c.disabled=c.value===get('applicant').value;if(c.disabled)c.checked=false;}}
 get('applicant').onchange=filterMembers;filterMembers();
 get('custom').checked=!!plan.contact;const showContact=()=>{dialog.querySelector('#category-contact').hidden=!get('custom').checked;};get('custom').onchange=showContact;showContact();
 for(const k of Object.keys(generalFields))get(k).value=plan.contact?.[k]??booking.generalDetails?.[k]??'';
 get('address').value=plan.address;get('documentReady').checked=plan.documentReady;get('photoReady').checked=plan.photoReady;
 dialog.querySelector('#reveal').onclick=()=>{const secrets=[...form.querySelectorAll('[data-secret]')],show=secrets.some(x=>x.type==='password');for(const e of secrets)e.type=show?'text':'password';dialog.querySelector('#reveal').textContent=t(show?'Hide sensitive values':'Show sensitive values');};
 let pending=false;
 dialog.querySelector('#cancel').onclick=()=>{if(!pending)dialog.close();};dialog.oncancel=e=>{if(pending)e.preventDefault();};
 dialog.onclose=()=>{for(const e of form.querySelectorAll('input'))e.value='';dialog.remove();};
 form.onsubmit=async e=>{
   e.preventDefault();if(pending)return;
   const contact=get('custom').checked?validate('general',Object.fromEntries(Object.keys(generalFields).map(k=>[k,get(k).value]))):null;
   if(contact&&Object.keys(contact.errors).length){alert.textContent=Object.values(contact.errors).join(' ');return;}
   const draft={applicantId:get('applicant').value||null,memberIds:[...form.querySelectorAll('[name=member]:checked:not(:disabled)')].map(x=>x.value),contact:contact?.data??null,address:get('address').value.trim(),documentReady:get('documentReady').checked,photoReady:get('photoReady').checked};
   pending=true;const controls=[...form.elements];controls.forEach(c=>c.disabled=true);
   try{const saved=await saveCategoryProfile(id,draft,previous,booking.pilgrims);dialog.close();refresh(saved);}
   catch(error){alert.textContent=error.message;pending=false;controls.forEach(c=>c.disabled=false);filterMembers();}
 };
 dialog.showModal();
}
