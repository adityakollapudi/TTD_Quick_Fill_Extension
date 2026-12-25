import '../scripts/messageValidator.js';
import {assistPanel,canSedFill} from '../components/assistPanel.js';
import {integrationStatus} from '../components/integrationStatus.js';
import {openEditor} from '../components/editor.js';
import {openCategoryEditor} from '../components/categoryPreparation.js';
import {getAllBookingData,restrictStorage} from '../storage/storage.js';
import {header} from '../components/header.js';
import {navigation} from '../components/navigation.js';
import {dashboard,populateDashboard} from '../pages/dashboard.js';
import {settings} from '../pages/settings.js';
import {categories,notify,version} from '../scripts/common.js';
import {defaults,readPreferences,savePreferences} from '../storage/storage.js';
import {diagnostic,diagnosticReport} from '../scripts/diagnosticLogger.js';
import {copyValue} from '../scripts/clipboardManager.js';
import {applyAppearance,localizeStatic,t} from '../scripts/uiLocale.js';
import {emptyAssignment,selectProfile,toggleProfile,moveProfile,assignedProfiles} from '../scripts/assignment.js';
import {openSetupWizard} from '../components/setupWizard.js';
const messages=globalThis.TTDMessages;
let report,scanSequence=0,scanTimer,scanRunning=false,scanQueued=false,booking,state={...defaults},active=defaults.category,busy=true,protectedStorage=false,loadFailed=false;
const revealed=new Set();let generalRevealed=false,sedResult="";
let assignment=[];
const view=document.querySelector('#view');
function hideDetails(){revealed.clear();generalRevealed=false;}
function renderData(){
  if(active==='settings'||!booking)return;
  const previous=document.activeElement,person=previous?.closest('[data-id]')?.dataset.id,action=previous?.dataset.action;
  populateDashboard(view,booking,revealed,generalRevealed);
  if(person&&action){const item=[...view.querySelectorAll('[data-id]')].find(e=>e.dataset.id===person);[...item?.querySelectorAll('button')??[]].find(e=>e.dataset.action===action)?.focus({preventScroll:true});}
}
function resetAssignment(){assignment=emptyAssignment(report?.rows?.length);sedResult='';}
function renderIntegration(focus){
  const target=document.querySelector('#integration-panel');
  if(target){
    if(assignment.length!==(report?.rows?.length??0))resetAssignment();
    const current=document.activeElement;
    if(!focus&&current&&target.contains(current)){
      if(current.hasAttribute('data-sed-row'))focus='[data-sed-row="'+current.dataset.sedRow+'"]';
      else if(current.hasAttribute('data-sed-choice'))focus='[data-sed-choice="'+current.dataset.sedChoice+'"]';
      else if(current.dataset.action)focus='[data-action="'+current.dataset.action+'"]';
    }
    target.innerHTML=integrationStatus(report,booking)+assistPanel(report,booking,active,assignment);
    localizeStatic(target);target.querySelector("#sed-result").textContent=sedResult;
    if(focus){const el=target.querySelector(focus);if(el&&!el.disabled)el.focus({preventScroll:true});else target.querySelector('[data-sed-row]')?.focus({preventScroll:true});}
  }
}
async function refreshIntegration(){
  if(document.hidden)return;
  if(scanRunning){scanQueued=true;return;}
  scanRunning=true;
  const seq=++scanSequence;
  let next;
  try{
    const raw=await chrome.runtime.sendMessage({type:'ttd:status'});
    next=messages.report(raw);
    if(!next&&raw?.status==='outside'&&raw.website===false)next={website:false,status:'outside'};
    if(!next&&['access-denied','attach-failed','scan-error','unsupported-metadata','storage-unavailable','changed'].includes(raw?.status))next={status:raw.status};
    if(!next){next={status:'unavailable'};diagnostic('SCAN_UNAVAILABLE');}
  }catch{next={status:'unavailable'};diagnostic('SCAN_UNAVAILABLE');}
  if(seq===scanSequence){
    const changed=JSON.stringify(report)!==JSON.stringify(next);
    const previous=report;report=next;if(changed){if(!messages.sameFormStructure(previous,next))resetAssignment();renderIntegration();}
  }
  scanRunning=false;
  if(scanQueued){scanQueued=false;refreshIntegration();}
}
chrome.runtime.onMessage.addListener((message,sender)=>{
  if(document.hidden||!messages.request(message,'ttd:changed')||!messages.content(sender,chrome.runtime.id))return;
  clearTimeout(scanTimer);scanTimer=setTimeout(refreshIntegration,250);
});
function render(){
  applyAppearance(state);
  document.querySelector('#header').innerHTML=header();
  localizeStatic(document.querySelector('#header'));
  document.querySelector('#navigation').innerHTML=navigation(active);
  localizeStatic(document.querySelector('#navigation'));
  document.querySelector('footer').textContent=t('Independent utility · Not affiliated with TTD');
  if(loadFailed&&active!=='settings'){
    view.innerHTML='<section class="card"><h2>Data unavailable</h2><p>Your records have not been changed. Retry or open Settings to restore a validated backup.</p><button class="secondary" data-action="retry">Retry</button></section>';
    localizeStatic(view);return;
  }
  view.innerHTML=active==='settings'?settings(state):dashboard(active,booking,state);
  localizeStatic(view);
  if(active==='settings'&&!protectedStorage){
    for(const action of ['backup','restore','clear'])view.querySelector('[data-action="'+action+'"]').disabled=true;
  }
  if(active!=='settings'){renderIntegration();renderData();}
}
async function update(next){
  busy=true;try{await savePreferences(next);state=next;return true;}
  catch{diagnostic('PREFERENCE_WRITE_FAILED');notify('Could not save preferences. Please retry.');return false;}
  finally{busy=false;render();}
}
function saved(data){booking=data;loadFailed=false;hideDetails();resetAssignment();render();}
function setup(step=0){
  if(!protectedStorage||loadFailed||!booking)return;
  hideDetails();renderData();
  openSetupWizard(booking,state,{open:setup,save:update,edit:(action,at)=>openEditor(action,action==='general'?booking.generalDetails:null,data=>{saved(data);setup(at);})},step);
}
document.addEventListener('click',async event=>{
  const button=event.target.closest('button');if(!button||busy||document.querySelector('dialog[open]'))return;
  const {route,action}=button.dataset;notify('');
  if(route){
    const old=active;hideDetails();resetAssignment();active=route;
    if(route==='settings')render();
    else if(Object.hasOwn(categories,route)){if(!await update({...state,category:route})){active=old;render();}}
    else{active=old;render();}
    window.scrollTo(0,0);document.querySelector('[data-route="'+active+'"][aria-current]')?.focus({preventScroll:true});
  }else if(action==='language'){hideDetails();resetAssignment();active='settings';render();document.querySelector('#language')?.focus();}
  else if(action==='setup')setup();
  else if(['row-up','row-down','clear-assignment'].includes(action)){
    if(active!=='pilgrim'||!canSedFill(report,booking))return;
    const row=Number(button.dataset.row);
    assignment=action==='clear-assignment'?emptyAssignment(report.rows.length):moveProfile(assignment,row,action==='row-up'?-1:1);
    const next=action==='row-up'?row-1:row+1;
    renderIntegration(action==='clear-assignment'?'[data-action="clear-assignment"]':'[data-sed-row="'+next+'"]');
  }
  else if(action==='retry')await load();
  else if(action==='scan')await refreshIntegration();
  else if(action==='category-profile'&&protectedStorage&&!loadFailed){hideDetails();renderData();openCategoryEditor(active,booking,saved);}
  else if(action==='choice-check'){
    if(active!=='pilgrim')return;
    busy=true;button.disabled=true;
    try{const reply=await chrome.runtime.sendMessage({type:'ttd:choice-check'});if(reply?.status==='prepared'){window.close();return;}sedResult='Dropdown check unavailable.';}
    catch{sedResult='Dropdown check unavailable.';}
    finally{busy=false;button.disabled=false;const el=document.querySelector('#sed-result');if(el)el.textContent=sedResult;}
  }
  else if(action==='quickfill'){const panel=document.querySelector('#assist-panel');panel?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});panel?.querySelector('[data-sed-row],a')?.focus({preventScroll:true});}
  else if(['sed-fill','sed-quickpaste','sed-typeassist'].includes(action)){
    if(active!=='pilgrim'||!protectedStorage||!canSedFill(report,booking))return;
    const mapping=structuredClone(report),selection=assignedProfiles(assignment,booking.pilgrims,mapping.rows.length);
    const result=text=>{sedResult=text;const el=document.querySelector('#sed-result');if(el)el.textContent=text;};
    if(!selection){result('Choose a different saved pilgrim for every form row.');return;}
    const pick=(record,keys)=>Object.fromEntries(keys.map(k=>[k,record[k]]));
    const payload={type:'ttd:'+action,mapping,general:pick(booking.generalDetails,['email','city','state','country','pincode']),pilgrims:selection.map(p=>pick(p,['name','age','gender','idProofType','idProofNumber']))};
    if(!(messages.sedFill(payload)||messages.sedAssist(payload))){result('Details or mapping are invalid. Refresh and review.');return;}
    busy=true;button.disabled=true;result('Preparing selected assistance mode. Keep this tab open.');
    try{
      const latest=await getAllBookingData();
      if(JSON.stringify(latest)!==JSON.stringify(booking)){saved(latest);result('Saved profiles changed. Select the pilgrims again.');return;}
      if(!messages.sameFormStructure(report,mapping)){resetAssignment();renderIntegration();result('Form changed during popup review. Refresh and review before retrying.');return;}
      const reply=await chrome.runtime.sendMessage(payload);if(reply?.status==='prepared'){window.close();return;}const why={'active-tab':'active tab changed',rescan:'worker rescan mismatch',protocol:'content protocol mismatch','protocol-version':'content version mismatch','protocol-route':'content route mismatch','protocol-payload':'content payload mismatch','worker-payload':'worker payload mismatch',snapshot:'form snapshot failed','stage-mapping':'confirmation mapping mismatch','stage-row-count':'confirmation row-count mismatch','stage-controls':'confirmation field controls invalid'};result(reply?.status==='changed'?'Form changed ('+(why[reply.reason]||'unknown stage')+'). Refresh and review before retrying.':'Could not prepare assistance. Refresh the official form and verify all fields.');
    }
    catch{result('Could not connect to the official form. Reload the tab and extension.');}
    finally{busy=false;button.disabled=false;await refreshIntegration();}
  }
  else if(action==='reveal-general'){generalRevealed=!generalRevealed;renderData();}
  else if(action==='reveal-pilgrim'){
    const id=button.closest('[data-id]')?.dataset.id;
    if(revealed.has(id))revealed.delete(id);else revealed.add(id);renderData();
  }else if(['add','edit','delete','general','clear'].includes(action)){
    if(!protectedStorage||(loadFailed&&action!=='clear'))return;
    const id=button.closest('[data-id]')?.dataset.id;
    const record=action==='general'?booking?.generalDetails:booking?.pilgrims.find(p=>p.id===id);
    if(['edit','delete'].includes(action)&&!record)return;
    hideDetails();renderData();openEditor(action,record,saved);
  }else if(['backup','restore'].includes(action)&&protectedStorage){
    window.open(chrome.runtime.getURL('pages/backup.html')+(action==='restore'?'#restore':'#export'),'_blank','noopener');
  }
  else if(action==='diagnostic'){
    const text=diagnosticReport(version()),panel=document.querySelector('#diagnostic-preview');
    panel.textContent=text;panel.hidden=false;
    if(!await copyValue(text))notify('Clipboard unavailable. Select and copy the diagnostic text manually.');
    else notify('Sanitized diagnostics copied.');
  }else if(action==='reset'){if(await update({...defaults}))notify('Preference defaults restored.');}
});
document.addEventListener('change',async event=>{
  const control=event.target;
  if(control.hasAttribute('data-sed-row')||control.hasAttribute('data-sed-choice')){
    if(busy||active!=='pilgrim'||!canSedFill(report,booking))return;
    const index=control.value===''?-1:Number(control.value);
    if(control.hasAttribute('data-sed-row')){
      const row=Number(control.dataset.sedRow);assignment=selectProfile(assignment,row,index<0?null:booking.pilgrims[index]?.id,booking.pilgrims);
      renderIntegration('[data-sed-row="'+row+'"]');
    }else{
      const choice=Number(control.dataset.sedChoice);assignment=toggleProfile(assignment,booking.pilgrims[choice]?.id,control.checked,booking.pilgrims);
      renderIntegration('[data-sed-choice="'+choice+'"]');
    }
    return;
  }
  if(!['largerText','rememberCategory','compact','language','theme'].includes(control.id))return;
  if(busy){render();return;}
  if(await update({...state,[control.id]:control.type==='checkbox'?control.checked:control.value})){notify(t('Preferences saved.'));document.getElementById(control.id)?.focus({preventScroll:true});}
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){hideDetails();renderData();
    clearTimeout(scanTimer);scanQueued=false;scanSequence++;
    for(const input of document.querySelectorAll('dialog input[data-secret]'))input.type='password';
    const reveal=document.querySelector('dialog #reveal');if(reveal)reveal.textContent=t('Show sensitive values');
  }else refreshIntegration();
});
window.addEventListener('pagehide',()=>{hideDetails();clearTimeout(scanTimer);scanSequence++;scanQueued=false;booking=null;report=null;resetAssignment();});
window.addEventListener('pageshow',event=>{if(event.persisted)load().then(refreshIntegration);});
async function load(){
  busy=true;protectedStorage=false;hideDetails();view.textContent='Loading saved details.';
  try{
    await restrictStorage();protectedStorage=true;
    state=await readPreferences(Object.keys(categories));active=state.category;booking=await getAllBookingData();resetAssignment();loadFailed=false;
  }catch{loadFailed=true;booking=null;diagnostic('STORAGE_READ_FAILED');}
  finally{busy=false;render();}
}
await load();await refreshIntegration();
