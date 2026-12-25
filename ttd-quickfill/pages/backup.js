import {restrictStorage,getAllBookingData,readPreferences} from '../storage/storage.js';
import {downloadBackup} from '../scripts/backupManager.js';
import {openRestore} from '../components/backupDialog.js';
import {applyAppearance,localizeStatic} from '../scripts/uiLocale.js';
const $=id=>document.getElementById(id);
let busy=false,ready=false;
const status=message=>$('statusText').textContent=message;
function resetSecrets(){$('password').value=$('repeat').value='';$('ack').checked=false;}
function update(){
 const secure=$('protect').checked;
 $('passwords').hidden=!secure;$('plain').hidden=secure;
 $('export').disabled=busy||!ready||(!secure&&!$('ack').checked);$('restore').disabled=busy||!ready;
 for(const key of ['protect','password','repeat','ack'])$(key).disabled=busy;
}
$('protect').onchange=()=>{resetSecrets();update();};
window.addEventListener('pagehide',()=>{resetSecrets();update();});
$('ack').onchange=update;
$('export').onclick=async()=>{
  if(!ready||busy)return;
  const password=$('protect').checked?$('password').value:null;
  if(password===null&&!$('ack').checked)return;
  if(password!==null&&(password.trim().length<12||password!==$('repeat').value)){status('Use at least 12 characters and enter the same password twice.');return;}
  busy=true;update();
  try{await downloadBackup(await getAllBookingData(),password);status('Download requested. Keep the JSON file private.');}
  catch{status('Unable to export a valid backup. Your records have not changed.');}
  finally{busy=false;resetSecrets();update();}
};
$('restore').onclick=()=>{if(ready&&!busy)openRestore(()=>status('Booking backup restored. Close and reopen the extension popup.'));};
try{await restrictStorage();const prefs=await readPreferences(['pilgrim','srivani','srivari','group']);applyAppearance(prefs);localizeStatic(document.body);ready=true;status('No data has been exported or replaced.');}catch{status('Unable to restrict storage access. Reload the extension.');}
update();
if(location.hash==='#restore'&&ready)$('restore').focus();
