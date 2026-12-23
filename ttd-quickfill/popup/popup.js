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
  view.innerHTML=active==='settings'?settings(state):dashboard(active);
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
  } else if(action==='language') {active='settings'; render(); notify('English is the only language in Phase 1.');}
  else if(action==='quickfill') futureFeature('QuickFill',4);
  else if(action==='add') futureFeature('Adding pilgrims',2);
  else if(action==='clear') futureFeature('Passenger data management',2);
  else if(action==='reset') {if(await update({...defaults})) notify('Preference defaults restored.');}
});
document.addEventListener('change',async event=>{
  if(!['largerText','rememberCategory'].includes(event.target.id)) return;
  if(busy) {render();return;}
  if(await update({...state,[event.target.id]:event.target.checked})) notify('Preferences saved.');
});
try {state=await readPreferences(Object.keys(categories));active=state.category;}
catch {notify('Preferences unavailable. You can still preview the interface.');}
finally {busy=false;render();}

