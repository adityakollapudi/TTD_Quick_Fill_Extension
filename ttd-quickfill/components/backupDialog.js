import {readBackupFile,isEncrypted,maxFileBytes,downloadBackup} from '../scripts/backupManager.js';
import {captureRestoreState,restoreBooking} from '../storage/storage.js';
import {diagnostic} from '../scripts/diagnosticLogger.js';
import {decodeBooking} from '../storage/storageValidator.js';
import {localizeStatic,t} from '../scripts/uiLocale.js';
export function backupSummary(booking){
 if(!booking)return null;
 return {pilgrims:booking.pilgrims.length,general:!!booking.generalDetails,plans:Object.keys(booking.categoryProfiles??{}).length,version:booking.version};
}
export function openRestore(onSaved){
  if(document.querySelector('dialog[open]'))return;
  const dialog=document.createElement('dialog');dialog.setAttribute('aria-labelledby','restore-title');dialog.innerHTML='<h2 id="restore-title">Restore booking backup</h2><p>Select a local JSON backup. The file is not uploaded. Restoring replaces all existing booking data, including any corrupted records.</p><label>Backup file <input type="file" accept=".json,application/json"></label><div id="unlock" hidden><label>Backup password <input type="password" maxlength="256" autocomplete="off"></label><button type="button" class="secondary" data-unlock>Unlock backup</button></div><p role="status"></p><div id="backup-preview" hidden></div><p id="backup-warning" hidden>Download a private copy of current records before replacing them. This optional copy is unencrypted. To download an encrypted copy, cancel and use Export.</p><button type="button" class="secondary" data-backup-current disabled>Download current plain JSON</button><label><input type="checkbox" disabled> I confirm replacement of all existing booking data.</label><div class="controls"><button type="button" data-cancel>Cancel</button><button type="button" class="primary" data-restore disabled>Replace booking data</button></div>';
  document.body.append(dialog);localizeStatic(dialog);
  const file=dialog.querySelector('input[type=file]'),confirm=dialog.querySelector('input[type=checkbox]'),status=dialog.querySelector('[role=status]'),replace=dialog.querySelector('[data-restore]'),cancel=dialog.querySelector('[data-cancel]');
  const preview=dialog.querySelector('#backup-preview'),backupCurrent=dialog.querySelector('[data-backup-current]'),warning=dialog.querySelector('#backup-warning');
  const unlock=dialog.querySelector('#unlock'),secret=unlock.querySelector('input'),unlockButton=unlock.querySelector('button');
  let candidate,expected,current,sequence=0,busy=false;
  const clear=()=>{candidate=null;expected=undefined;current=null;confirm.checked=false;confirm.disabled=true;replace.disabled=true;preview.hidden=true;preview.replaceChildren();backupCurrent.disabled=true;warning.hidden=true;};
  dialog.onclose=()=>{sequence++;secret.value='';clear();dialog.remove();};cancel.onclick=()=>{if(!busy)dialog.close();};
  dialog.oncancel=e=>{if(busy)e.preventDefault();};
  file.onchange=()=>{secret.value='';unlock.hidden=true;validateFile(false);};
  unlockButton.onclick=()=>validateFile(true);
  secret.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();unlockButton.click();}};
  async function validateFile(attempt){
    if(busy)return;
    const password=secret.value;secret.value='';unlockButton.disabled=true;
    const seq=++sequence;clear();status.textContent='Validating locally.';
    try{
      const selected=file.files[0];if(!selected||selected.size>maxFileBytes)throw Error('BACKUP_INVALID');
      const text=await selected.text();if(seq!==sequence)return;
      if(isEncrypted(text)&&!attempt){unlock.hidden=false;secret.focus();status.textContent='Enter your backup password.';return;}
      const parsed=await readBackupFile(text,password),snapshot=await captureRestoreState();
      if(seq!==sequence)return;unlock.hidden=true;candidate=parsed;expected=snapshot;confirm.disabled=false;
      try{current=decodeBooking(snapshot===undefined?undefined:JSON.parse(snapshot));}catch{current=null;}
      const now=backupSummary(current),incoming=backupSummary(parsed),display=v=>typeof v==='boolean'?t(v?'Yes':'No'):v??'—';
      preview.innerHTML=`<table class="backup-comparison"><thead><tr><th scope="col"></th><th scope="col">Current records</th><th scope="col">Incoming backup</th></tr></thead><tbody>${[['Pilgrims','pilgrims'],['General details','general'],['Category plans','plans']].map(([label,key])=>`<tr><th scope="row">${label}</th><td>${display(now?.[key])}</td><td>${display(incoming[key])}</td></tr>`).join('')}</tbody></table>`;
      localizeStatic(preview);preview.hidden=false;warning.hidden=!current;backupCurrent.disabled=!current;
      status.textContent='Valid backup. '+(!current?'Current records could not be validated. ':'')+(parsed.version===1?'Legacy backup: replacing records also removes any current category plans. ':'')+'Review the comparison and confirm replacement.';
    }catch{if(seq===sequence){diagnostic('BACKUP_INVALID');status.textContent='Check the backup file and password. No records changed.';}}finally{if(seq===sequence)unlockButton.disabled=false;}
  };
  confirm.onchange=()=>replace.disabled=!candidate||!confirm.checked;
  backupCurrent.onclick=async()=>{
    if(!candidate||!current||busy)return;
    const seq=sequence,snapshot=expected,copy=current;
    try{const latest=await captureRestoreState();if(seq!==sequence||!candidate)return;if(latest!==snapshot){status.textContent='Records or selected backup changed; select the backup again.';clear();return;}await downloadBackup(copy);status.textContent='Current backup download requested. Keep it private.';}
    catch{status.textContent='Could not download a current backup.';}
  };
  replace.onclick=async()=>{
    if(!candidate||!confirm.checked||busy)return;
    busy=true;file.disabled=confirm.disabled=replace.disabled=cancel.disabled=backupCurrent.disabled=true;
    try{const saved=await restoreBooking(candidate,expected);dialog.close();onSaved(saved);}
    catch{diagnostic('BACKUP_RESTORE_FAILED');status.textContent='Restore failed or data changed since review. Select the backup again.';clear();file.disabled=cancel.disabled=false;busy=false;}
  };
  dialog.showModal();
}
