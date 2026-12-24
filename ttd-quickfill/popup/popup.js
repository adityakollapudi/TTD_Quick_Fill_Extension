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
const messages=globalThis.TTDMessages;
let report,scanSequence=0,scanTimer,scanRunning=false,scanQueued=false,booking,state={...defaults},active=defaults.category,busy=true,protectedStorage=false,loadFailed=false;
const revealed=new Set();let generalRevealed=false,sedResult="";
const view=document.querySelector('#view');
function hideDetails(){revealed.clear();generalRevealed=false;}
function renderData(){if(active!=='settings'&&booking)populateDashboard(view,booking,revealed,generalRevealed);}
function renderIntegration(){
  const target=document.querySelector('#integration-panel');
  if(target){target.innerHTML=integrationStatus(report,booking)+assistPanel(report,booking,active);target.querySelector("#sed-result").textContent=sedResult;}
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
    report=next;if(changed)renderIntegration();
  }
  scanRunning=false;
  if(scanQueued){scanQueued=false;refreshIntegration();}
}
chrome.runtime.onMessage.addListener((message,sender)=>{
  if(document.hidden||!messages.request(message,'ttd:changed')||!messages.content(sender,chrome.runtime.id))return;
  clearTimeout(scanTimer);scanTimer=setTimeout(refreshIntegration,250);
});
function render(){
  document.querySelector('#navigation').innerHTML=navigation(active);
  document.documentElement.classList.toggle('large',state.largerText);
  if(loadFailed&&active!=='settings'){
    view.innerHTML='<section class="card"><h2>Data unavailable</h2><p>Your records have not been changed. Retry or open Settings to restore a validated backup.</p><button class="secondary" data-action="retry">Retry</button></section>';
    return;
  }
  view.innerHTML=active==='settings'?settings(state):dashboard(active,booking);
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
document.querySelector('#header').innerHTML=header();
function saved(data){booking=data;loadFailed=false;hideDetails();render();}
document.addEventListener('click',async event=>{
  const button=event.target.closest('button');if(!button||busy||document.querySelector('dialog[open]'))return;
  const {route,action}=button.dataset;notify('');
  if(route){
    const old=active;hideDetails();active=route;
    if(route==='settings')render();
    else if(Object.hasOwn(categories,route)){if(!await update({...state,category:route})){active=old;render();}}
    else{active=old;render();}
    window.scrollTo(0,0);
  }else if(action==='language'){hideDetails();active='settings';render();notify('English is the only language currently.');}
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
  else if(action==='quickfill')document.querySelector('#assist-panel')?.scrollIntoView({behavior:'smooth'});
  else if(['sed-fill','sed-quickpaste','sed-typeassist'].includes(action)){
    if(active!=='pilgrim'||!protectedStorage||!canSedFill(report,booking))return;
    const mapping=structuredClone(report),selection=[...document.querySelectorAll('[data-sed-row]')].map(e=>e.value);
    const result=text=>{sedResult=text;const el=document.querySelector('#sed-result');if(el)el.textContent=text;};
    if(selection.length!==mapping.rows.length||selection.some(x=>x===''||!Number.isInteger(Number(x))||!booking.pilgrims[Number(x)])||new Set(selection).size!==selection.length){result('Choose a different saved pilgrim for every form row.');return;}
    const pick=(record,keys)=>Object.fromEntries(keys.map(k=>[k,record[k]]));
    const payload={type:'ttd:'+action,mapping,general:pick(booking.generalDetails,['email','city','state','country','pincode']),pilgrims:selection.map(i=>pick(booking.pilgrims[Number(i)],['name','age','gender','idProofType','idProofNumber']))};
    if(!(messages.sedFill(payload)||messages.sedAssist(payload))){result('Details or mapping are invalid. Refresh and review.');return;}
    busy=true;button.disabled=true;result('Preparing selected assistance mode. Keep this tab open.');
    try{const reply=await chrome.runtime.sendMessage(payload);if(reply?.status==='prepared'){window.close();return;}result(reply?.status==='changed'?'Form changed. Refresh and review before retrying.':'Could not prepare assistance. Refresh the official form and verify all fields.');}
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
  if(!['largerText','rememberCategory'].includes(event.target.id))return;
  if(busy){render();return;}
  if(await update({...state,[event.target.id]:event.target.checked}))notify('Preferences saved.');
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){hideDetails();renderData();
    clearTimeout(scanTimer);scanQueued=false;scanSequence++;
    for(const input of document.querySelectorAll('dialog input[data-secret]'))input.type='password';
    const reveal=document.querySelector('dialog #reveal');if(reveal)reveal.textContent='Show sensitive values';
  }else refreshIntegration();
});
window.addEventListener('pagehide',()=>{hideDetails();clearTimeout(scanTimer);scanSequence++;scanQueued=false;booking=null;report=null;});
window.addEventListener('pageshow',event=>{if(event.persisted)load().then(refreshIntegration);});
async function load(){
  busy=true;protectedStorage=false;hideDetails();view.textContent='Loading saved details.';
  try{
    await restrictStorage();protectedStorage=true;
    state=await readPreferences(Object.keys(categories));active=state.category;booking=await getAllBookingData();loadFailed=false;
  }catch{loadFailed=true;booking=null;diagnostic('STORAGE_READ_FAILED');}
  finally{busy=false;render();}
}
await load();await refreshIntegration();
