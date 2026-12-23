import assert from 'node:assert/strict';
import * as db from '../ttd-quickfill/storage/storage.js';
import {dashboard} from '../ttd-quickfill/pages/dashboard.js';
import {validate} from '../ttd-quickfill/scripts/validation.js';

const store={preferences:{largerText:true}};
let queue=Promise.resolve();
Object.defineProperty(navigator,'locks',{value:{request(key,fn){
  assert.equal(key,'quickfill-booking');
  const task=queue.then(fn);
  queue=task.catch(()=>{});
  return task;
}}});
globalThis.chrome={storage:{local:{
  get:async()=>structuredClone(store),
  set:async data=>Object.assign(store,structuredClone(data)),
  remove:async key=>delete store[key]
}}};
const person=i=>({name:'  Test Pilgrim ',age:'35',gender:'Other',idProofType:'Passport',idProofNumber:'TEST000'+i});
const general={mobileNumber:'9876543210',email:'test@example.org',country:'India',city:'Test City',state:'Test State',pincode:'500001',gothram:'Demo'};
const invalid=(kind,data,key)=>assert(validate(kind,data).errors[key],key);
for(const key of Object.keys(person(1))) invalid('pilgrim',{...person(1),[key]:''},key);
for(const key of Object.keys(general).filter(k=>k!=='gothram')) invalid('general',{...general,[key]:''},key);
for(const age of [-1,0,2.5,121,'abc']) invalid('pilgrim',{...person(1),age},'age');
for(const [key,value] of Object.entries({mobileNumber:'12345',email:'bad',pincode:'x'})) invalid('general',{...general,[key]:value},key);
invalid('pilgrim',{...person(1),idProofType:'Aadhaar Card'},'idProofNumber');
assert.equal(validate('general',{...general,country:'USA',pincode:'01234'}).data.pincode,'01234');
assert.match(dashboard('pilgrim',await db.getAllBookingData()),/No pilgrims added/);
await db.addPilgrim(person(1));
const [first]=await db.getPilgrims();
assert.equal(first.name,'Test Pilgrim');
await assert.rejects(db.addPilgrim(person(1)),/Duplicate/);
await Promise.all([2,3,4,5,6].map(i=>db.addPilgrim(person(i))).concat(db.saveGeneralDetails(general)));
assert.deepEqual(await db.getGeneralDetails(),general);
const saved=await db.getAllBookingData();
assert.equal(saved.pilgrims.length,6);
assert.equal(new Set(saved.pilgrims.map(p=>p.id)).size,6);
const html=dashboard('srivani',saved);
assert(!html.includes(first.idProofNumber));
assert.match(html,/data-action="add" disabled/);
await assert.rejects(db.addPilgrim(person(7)),/Six/);
await db.updatePilgrim(first.id,{...person(1),age:44});
assert.equal((await db.getPilgrims())[0].age,44);
assert.deepEqual((await db.getPilgrims()).slice(1),saved.pilgrims.slice(1));
await db.saveGeneralDetails({...general,gothram:'',city:'Updated'});
for(const [i,p] of saved.pilgrims.entries()){
  await db.deletePilgrim(p.id);
  assert.equal((await db.getPilgrims()).length,5-i);
}
assert.equal((await db.getGeneralDetails()).city,'Updated');
assert.equal((await db.getGeneralDetails()).gothram,'');
await db.clearPassengerData();
assert.deepEqual(store,{preferences:{largerText:true}});
chrome.storage.local.set=async()=>{throw Error('write failure')};
await assert.rejects(db.addPilgrim(person(1)),/write failure/);
assert.equal((await db.getPilgrims()).length,0);
console.log('PASS: validation, concurrent saves, edits, limits, masking, deletion, general details, reset and write failure');
