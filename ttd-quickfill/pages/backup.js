import {restrictStorage,getAllBookingData} from '../storage/storage.js';
import {downloadBackup} from '../scripts/backupManager.js';
import {openRestore} from '../components/backupDialog.js';
const $=id=>document.getElementById(id);
let busy=false,ready=false;
const status=message=>$('statusText').textContent=message;
function update(){$('export').disabled=busy||!ready||!$('ack').checked;$('restore').disabled=busy||!ready;}
$('ack').onchange=update;
$('export').onclick=async()=>{
  if(!ready||busy||!$('ack').checked)return;
  busy=true;update();
  try{downloadBackup(await getAllBookingData());status('Download requested. Keep the JSON file private.');}
  catch{status('Unable to export a valid backup. Your records have not changed.');}
  finally{busy=false;$('ack').checked=false;update();}
};
$('restore').onclick=()=>{if(ready&&!busy)openRestore(()=>status('Booking backup restored. Close and reopen the extension popup.'));};
try{await restrictStorage();ready=true;status('No data has been exported or replaced.');}catch{status('Unable to restrict storage access. Reload the extension.');}
update();
if(location.hash==='#restore'&&ready)$('restore').focus();
