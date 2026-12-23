import {validBooking} from '../storage/storageValidator.js';
export const maxBackupBytes=64*1024;
export function encodeBackup(booking){
  if(!validBooking(booking))throw Error('BACKUP_INVALID');
  return JSON.stringify({format:'ttd-quickfill-backup',version:1,booking},null,2);
}
export function decodeBackup(text){
  if(typeof text!=='string'||new TextEncoder().encode(text).length>maxBackupBytes)throw Error('BACKUP_INVALID');
  let parsed;
  try{parsed=JSON.parse(text);}catch{throw Error('BACKUP_INVALID');}
  if(!parsed||Object.keys(parsed).length!==3||parsed.format!=='ttd-quickfill-backup'||parsed.version!==1||!validBooking(parsed.booking))throw Error('BACKUP_INVALID');
  return structuredClone(parsed.booking);
}
export function downloadBackup(booking){
  const blob=new Blob([encodeBackup(booking)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download='TTD-QuickFill-backup.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
}
