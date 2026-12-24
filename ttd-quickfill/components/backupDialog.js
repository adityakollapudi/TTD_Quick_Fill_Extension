import {decodeBackup,maxBackupBytes} from '../scripts/backupManager.js';
import {captureRestoreState,restoreBooking} from '../storage/storage.js';
import {diagnostic} from '../scripts/diagnosticLogger.js';
export function openRestore(onSaved){
  if(document.querySelector('dialog[open]'))return;
  const dialog=document.createElement('dialog');dialog.innerHTML='<h2>Restore booking backup</h2><p>Select a local JSON backup. The file is not uploaded. Restoring replaces all existing booking data, including any corrupted records.</p><label>Backup file <input type="file" accept=".json,application/json"></label><p role="status"></p><label><input type="checkbox" disabled> I confirm replacement of all existing booking data.</label><div class="controls"><button type="button" data-cancel>Cancel</button><button type="button" class="primary" data-restore disabled>Replace booking data</button></div>';
  document.body.append(dialog);
  const file=dialog.querySelector('input[type=file]'),confirm=dialog.querySelector('input[type=checkbox]'),status=dialog.querySelector('[role=status]'),replace=dialog.querySelector('[data-restore]'),cancel=dialog.querySelector('[data-cancel]');
  let candidate,expected,sequence=0,busy=false;
  const clear=()=>{candidate=null;expected=undefined;confirm.checked=false;confirm.disabled=true;replace.disabled=true;};
  dialog.onclose=()=>{sequence++;clear();dialog.remove();};cancel.onclick=()=>{if(!busy)dialog.close();};
  dialog.oncancel=e=>{if(busy)e.preventDefault();};
  file.onchange=async()=>{
    const seq=++sequence;clear();status.textContent='Validating locally.';
    try{
      const selected=file.files[0];if(!selected||selected.size>maxBackupBytes)throw Error('BACKUP_INVALID');
      const parsed=decodeBackup(await selected.text()),snapshot=await captureRestoreState();
      if(seq!==sequence)return;candidate=parsed;expected=snapshot;confirm.disabled=false;
      status.textContent='Valid backup: '+parsed.pilgrims.length+' pilgrim(s), general details '+(parsed.generalDetails?'present':'absent')+', '+Object.keys(parsed.categoryProfiles??{}).length+' category plan(s). Review and confirm replacement.';
    }catch{if(seq===sequence){diagnostic('BACKUP_INVALID');status.textContent='Backup could not be validated. No records changed.';}}
  };
  confirm.onchange=()=>replace.disabled=!candidate||!confirm.checked;
  replace.onclick=async()=>{
    if(!candidate||!confirm.checked||busy)return;
    busy=true;file.disabled=confirm.disabled=replace.disabled=cancel.disabled=true;
    try{const saved=await restoreBooking(candidate,expected);dialog.close();onSaved(saved);}
    catch{diagnostic('BACKUP_RESTORE_FAILED');status.textContent='Restore failed or data changed since review. Select the backup again.';clear();file.disabled=cancel.disabled=false;busy=false;}
  };
  dialog.showModal();
}
