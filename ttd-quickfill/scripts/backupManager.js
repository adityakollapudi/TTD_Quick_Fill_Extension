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
export const maxFileBytes=96*1024;
const encoder=new TextEncoder(),format='ttd-quickfill-encrypted',iterations=600000;
const encode64=bytes=>btoa(Array.from(bytes,x=>String.fromCharCode(x)).join(''));
function decode64(value,min,max){
  if(typeof value!=='string'||value.length>4*Math.ceil(max/3))throw Error('BACKUP_INVALID');
  const bytes=Uint8Array.from(atob(value),ch=>ch.charCodeAt(0));
  if(bytes.length<min||bytes.length>max||encode64(bytes)!==value)throw Error('BACKUP_INVALID');
  return bytes;
}
async function keyFor(password,salt){
  if(typeof password!=='string'||password.trim().length<12||password.length>256)throw Error('BACKUP_INVALID');
  const raw=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function encryptBackup(booking,password){
  const data=encoder.encode(encodeBackup(booking));
  if(data.length>maxBackupBytes)throw Error('BACKUP_INVALID');
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
  const key=await keyFor(password,salt);
  const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:encoder.encode(format+'-1')},key,data);
  return JSON.stringify({format,version:1,salt:encode64(salt),iv:encode64(iv),ciphertext:encode64(new Uint8Array(ciphertext))});
}
export function isEncrypted(text){
  if(typeof text!=='string'||encoder.encode(text).length>maxFileBytes)throw Error('BACKUP_INVALID');
  return JSON.parse(text)?.format===format;
}
export async function readBackupFile(text,password){
  try{
    if(!isEncrypted(text))return decodeBackup(text);
    const packet=JSON.parse(text);
    if(packet.version!==1||Object.keys(packet).length!==5)throw Error();
    const salt=decode64(packet.salt,16,16),iv=decode64(packet.iv,12,12),data=decode64(packet.ciphertext,17,maxBackupBytes+16);
    const plaintext=await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:encoder.encode(format+'-1')},await keyFor(password,salt),data);
    return decodeBackup(new TextDecoder('utf-8',{fatal:true}).decode(plaintext));
  }catch{throw Error('BACKUP_INVALID');}
}
export async function downloadBackup(booking,password=null){
  const blob=new Blob([password===null?encodeBackup(booking):await encryptBackup(booking,password)],{type:'application/json'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=password===null?'TTD-QuickFill-backup.json':'TTD-QuickFill-encrypted.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
}
