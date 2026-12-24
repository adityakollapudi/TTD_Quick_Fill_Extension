import {validate,limit} from '../scripts/validation.js';
import {decodeBooking,validBooking,documentKey,emptyBooking} from './storageValidator.js';
import {diagnostic} from '../scripts/diagnosticLogger.js';
import {categoryProfile,validCategoryProfile,categoryAdapter} from '../scripts/categoryProfiles.js';
export {defaults,readPreferences,savePreferences} from './preferences.js';
export class BookingError extends Error{
  constructor(message,fields={}){super(message);this.fields=fields;}
}
export async function restrictStorage(){
  try{await chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'});}
  catch{diagnostic('STORAGE_ACCESS_FAILED');throw new BookingError('Unable to restrict storage access. Reload the extension.');}
}
async function readRaw(){
  try{return (await chrome.storage.local.get('booking')).booking;}
  catch{diagnostic('STORAGE_READ_FAILED');throw new BookingError('Could not read local storage. Retry.');}
}
export async function getAllBookingData(){
  const raw=await readRaw();
  try{return decodeBooking(raw);}
  catch{diagnostic('STORAGE_SCHEMA_INVALID');throw new BookingError('Stored booking data is invalid or from an unsupported version. Records have not been changed. Restore a validated backup or explicitly clear the data.');}
}
export const getPilgrims=async()=>(await getAllBookingData()).pilgrims;
export const getGeneralDetails=async()=>(await getAllBookingData()).generalDetails;
const lock=fn=>navigator.locks.request('quickfill-booking',fn);
async function write(booking){
  if(!validBooking(booking))throw new BookingError('Data integrity check failed. No changes saved.');
  try{await chrome.storage.local.set({booking});}
  catch{diagnostic('STORAGE_WRITE_FAILED');throw new BookingError('Local storage write failure. Retry.');}
  return booking;
}
function change(edit){return lock(async()=>{const booking=await getAllBookingData();edit(booking);return write(booking);});}
function checked(kind,input){
  const {data,errors}=validate(kind,input);
  if(Object.keys(errors).length)throw new BookingError('Check the highlighted fields.',errors);
  return data;
}
function savePilgrim(id,input,expectedUpdatedAt){
  return change(booking=>{
    const {pilgrims}=booking;
    const data=checked('pilgrim',input),current=pilgrims.find(p=>p.id===id);
    if(id!==null&&!current)throw new BookingError('This pilgrim was removed. Reopen the popup.');
    if(current&&expectedUpdatedAt!==undefined&&current.updatedAt!==expectedUpdatedAt)throw new BookingError('This pilgrim changed in another view. Reopen and review.');
    if(!current&&pilgrims.length>=limit)throw new BookingError('Six pilgrims are already saved.');
    if(pilgrims.some(p=>p!==current&&documentKey(p)===documentKey(data)))throw new BookingError('Duplicate document.',{idProofNumber:'This document is already saved.'});
    const now=new Date().toISOString();
    if(current){
      if(Object.keys(data).some(k=>data[k]!==current[k]))for(const plan of Object.values(booking.categoryProfiles??{}))if(plan.applicantId===id||plan.memberIds.includes(id)){plan.documentReady=false;plan.photoReady=false;}
      Object.assign(current,data,{updatedAt:now});
    }
    else pilgrims.push({...data,id:crypto.randomUUID(),createdAt:now,updatedAt:now});
  });
}
export const addPilgrim=input=>savePilgrim(null,input);
export const updatePilgrim=(id,input,expectedUpdatedAt)=>{
  if(!id)throw new BookingError('Select a pilgrim to edit.');return savePilgrim(id,input,expectedUpdatedAt);
};
export const deletePilgrim=(id,expectedUpdatedAt)=>change(booking=>{
  const current=booking.pilgrims.find(p=>p.id===id);
  if(!current||expectedUpdatedAt!==undefined&&current.updatedAt!==expectedUpdatedAt)throw new BookingError('This pilgrim was removed or updated. Reopen and review.');
  booking.pilgrims=booking.pilgrims.filter(p=>p.id!==id);
  for(const plan of Object.values(booking.categoryProfiles??{}))if(plan.applicantId===id||plan.memberIds.includes(id)){
    if(plan.applicantId===id)plan.applicantId=null;
    plan.memberIds=plan.memberIds.filter(x=>x!==id);plan.documentReady=false;plan.photoReady=false;
  }
});
export const saveCategoryProfile=(id,input,expected,expectedPilgrims)=>change(booking=>{
  if(!categoryAdapter(id)||JSON.stringify(categoryProfile(booking,id))!==JSON.stringify(expected)||JSON.stringify(booking.pilgrims)!==JSON.stringify(expectedPilgrims))throw new BookingError('Profiles changed. Reopen and review.');
  if(!validCategoryProfile(id,input,booking.pilgrims))throw new BookingError('Check the applicant, unique group members, contact details and address.');
  const previous=categoryProfile(booking,id),plan=structuredClone(input);
  if(previous&&(previous.applicantId!==plan.applicantId||JSON.stringify(previous.memberIds)!==JSON.stringify(plan.memberIds))){plan.documentReady=false;plan.photoReady=false;}
  booking.version=2;booking.categoryProfiles??={};booking.categoryProfiles[id]=plan;
});
export const saveGeneralDetails=(input,expected)=>change(booking=>{
  if(expected!==undefined&&JSON.stringify(expected)!==JSON.stringify(booking.generalDetails))throw new BookingError('General details changed in another view. Reopen and review.');
  booking.generalDetails=checked('general',input);
});
// Capture raw snapshot in memory for compare-and-swap replacement even if corrupt.
export const captureRestoreState=async()=>JSON.stringify(await readRaw());
export function restoreBooking(booking,expected){
  if(!validBooking(booking))return Promise.reject(new BookingError('Backup is invalid.'));
  const safe=structuredClone(booking);
  return lock(async()=>{
    if(JSON.stringify(await readRaw())!==expected)throw new BookingError('Local data changed after review. Review the backup again.');
    return write(safe);
  });
}
export const clearPassengerData=()=>lock(async()=>{
  try{await chrome.storage.local.remove('booking');return emptyBooking();}
  catch{diagnostic('STORAGE_WRITE_FAILED');throw new BookingError('Could not remove local data. Retry.');}
});
