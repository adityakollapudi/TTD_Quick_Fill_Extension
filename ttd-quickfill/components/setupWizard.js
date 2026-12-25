import {t,localizeStatic,languageNames} from '../scripts/uiLocale.js';
export function setupCard(booking,state){
 if(state?.setupComplete)return '';
 const ready=Number(!!booking?.pilgrims?.length)+Number(!!booking?.generalDetails);
 return `<section class="card setup-card"><div><h2>Set up QuickFill</h2><p>${ready}/2 ${t('Ready')} · ${t('Save your local profiles before booking.')}</p></div><button class="secondary" data-action="setup">Setup guide</button></section>`;
}
// The wizard delegates edits to the existing validated editors; it never creates
// sample personal data or writes to an official form.
export function openSetupWizard(booking,state,handlers,step=0){
 if(document.querySelector('dialog[open]'))return;
 const dialog=document.createElement('dialog');dialog.className='setup-wizard';dialog.setAttribute('aria-labelledby','setup-title');
 const steps=['Choose appearance and language','Save a pilgrim profile','Save contact details','Review and practise'];
 const done=[true,!!booking?.pilgrims?.length,!!booking?.generalDetails,true];
 step=Math.max(0,Math.min(3,step));
 dialog.innerHTML=`<h2 id="setup-title">Set up QuickFill</h2><p>${t('Step')} ${step+1}/4</p><progress max="4" value="${step+1}" aria-label="Setup progress"></progress><h3>${steps[step]}</h3>
 ${step===0?`<label>Language <select id="setup-language">${Object.entries(languageNames).map(([key,label])=>`<option value="${key}" ${state.language===key?'selected':''}>${label}</option>`).join('')}</select></label><label>Theme <select id="setup-theme">${['light','dark','system'].map(v=>`<option value="${v}" ${state.theme===v?'selected':''}>${v[0].toUpperCase()+v.slice(1)}</option>`).join('')}</select></label>`:step===1?`<p>${booking?.pilgrims?.length??0} ${t('pilgrims')}</p><button class="secondary" data-setup="add" ${booking?.pilgrims?.length>=6?'disabled':''}>Add Pilgrim</button>`:step===2?`<p>${done[2]?'Saved':'Not saved'}</p><button class="secondary" data-setup="general">${done[2]?'Edit':'Add details'}</button>`:`<ul><li>${t('Pilgrims')}: ${done[1]?t('Ready'):t('Not set')}</li><li>${t('General details')}: ${done[2]?t('Ready'):t('Not set')}</li></ul><p>Try the practice workspace with synthetic details. Live assistance is available only on the recognized Special Entry Darshan form.</p><a class="secondary" href="../practice/practice.html" target="_blank" rel="noopener">Open Local Testing Lab</a>`}
 <p role="alert" class="danger"></p><div class="controls"><button data-setup="skip">Skip for now</button><button data-setup="back" ${step===0?'disabled':''}>Back</button><button class="primary" data-setup="next" ${!done[step]?'disabled':''}>${step===3?'Finish setup':'Next'}</button></div>`;
 document.body.append(dialog);localizeStatic(dialog);
 dialog.onclose=()=>dialog.remove();
 let pending=false;dialog.oncancel=e=>{if(pending)e.preventDefault();};
 dialog.addEventListener('click',async e=>{
   const action=e.target.closest('[data-setup]')?.dataset.setup;if(!action||pending)return;
   if(action==='skip'){dialog.close();return;}
   if(action==='back'){dialog.close();handlers.open(step-1);return;}
   if(action==='add'||action==='general'){dialog.close();handlers.edit(action,step);return;}
   if(action==='next'){
     if(!done[step])return;
     pending=true;const buttons=[...dialog.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);
     const next=step===0?{...state,language:dialog.querySelector('#setup-language').value,theme:dialog.querySelector('#setup-theme').value}:step===3?{...state,setupComplete:true}:null;
     if(next&&!await handlers.save(next)){pending=false;buttons.forEach(b=>b.disabled=false);if(step===0)dialog.querySelector('[data-setup=back]').disabled=true;dialog.querySelector('[role=alert]').textContent='Preferences could not be saved.';return;}
     dialog.close();if(step<3)handlers.open(step+1);
   }
 });
 dialog.showModal();
}
