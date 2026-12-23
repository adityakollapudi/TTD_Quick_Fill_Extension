import {assistPanel} from '../components/assistPanel.js';
import {integrationStatus} from '../components/integrationStatus.js';
let report,scanSequence=0;
async function refreshIntegration(){
  const seq=++scanSequence;
  try {const next=await chrome.runtime.sendMessage({type:'ttd:status'});if(seq===scanSequence)report=next;}
  catch {if(seq===scanSequence)report={status:'unavailable'};}
  if(seq===scanSequence)renderIntegration();
}
function renderIntegration(){
  const target=document.querySelector('#integration-panel');
  if(target)target.innerHTML=integrationStatus(report,booking)+assistPanel(report,booking);
}
chrome.runtime.onMessage.addListener((message,sender)=>{
  if(message?.type==='ttd:changed'&&sender.id===chrome.runtime.id&&sender.tab)refreshIntegration();
});
import {openEditor} from '../components/editor.js';
import {getAllBookingData} from '../storage/storage.js';
let booking;
import {header} from '../components/header.js';
import {navigation} from '../components/navigation.js';
import {dashboard} from '../pages/dashboard.js';
import {settings} from '../pages/settings.js';
import {categories, notify, futureFeature} from '../scripts/common.js';
import {defaults, readPreferences, savePreferences} from '../storage/storage.js';

let state={...defaults}, active=defaults.category, busy=true;
const view=document.querySelector('#view');
function render() {
  document.querySelector('#navigation').innerHTML=navigation(active);
  document.documentElement.classList.toggle('large',state.largerText);
  view.innerHTML=active==='settings'?settings(state):dashboard(active,booking);
  if(active!=='settings'){view.insertAdjacentHTML('afterbegin','<div id="integration-panel"></div>');renderIntegration();}
}
async function update(next) {
  busy=true;
  try { await savePreferences(next); state=next; return true; }
  catch { notify('Could not save preferences. Please try again.'); return false; }
  finally { busy=false; render(); }
}
document.querySelector('#header').innerHTML=header();
document.addEventListener('click',async event=>{
  const button=event.target.closest('button');
  if(!button || busy) return;
  const {route,action}=button.dataset;
  notify('');
  if(route) {
    const old=active; active=route;
    if(route==='settings') render();
    else if(!await update({...state,category:route})) {active=old; render();}
    window.scrollTo(0,0);
  } else if(action==='language') {active='settings'; render(); notify('English is the only language currently.');}
  else if(action==='scan') refreshIntegration();
  else if(action==='quickfill') document.querySelector('#assist-panel')?.scrollIntoView({behavior:'smooth'});
  else if (['add','edit','delete','general','clear'].includes(action)) {
    const id = button.closest('[data-id]')?.dataset.id;
    const record = action==='general' ? booking.generalDetails : booking.pilgrims.find(p=>p.id===id);
    openEditor(action,record,saved=>{booking=saved;render();});
  }
  else if(action==='reset') {if(await update({...defaults})) notify('Preference defaults restored.');}
});
document.addEventListener('change',async event=>{
  if(!['largerText','rememberCategory'].includes(event.target.id)) return;
  if(busy) {render();return;}
  if(await update({...state,[event.target.id]:event.target.checked})) notify('Preferences saved.');
});
async function load() {
  busy=true;
  view.textContent='Loading saved details…';
  try {
    state=await readPreferences(Object.keys(categories));
    active=state.category;
    booking=await getAllBookingData();
    render();
    busy=false;
  } catch {
    view.innerHTML='<p>Unable to load local data. Your records are unchanged.</p><button class="secondary">Retry</button>';
    view.querySelector('button').onclick=load;
  }
}
await load();
await refreshIntegration();

