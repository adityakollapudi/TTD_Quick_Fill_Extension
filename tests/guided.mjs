import assert from 'node:assert/strict';
import {GuidedSession,guidedValue} from '../ttd-quickfill/scripts/guidedAssist.js';
import '../ttd-quickfill/scripts/messageValidator.js';
const field=(property,expected,row=0,options={})=>({property,expected,row,element:{isConnected:true,tagName:'INPUT',type:'text',value:'',matches:()=>false,...options}});
const build=()=>({rows:[[field('name','Synthetic One',1),field('age',30,1),field('gender','Female',1),field('idProofType','Passport',1),field('idProofNumber','TEST001',1)]],general:[field('country','IN'),{...field('state','AP'),country:'IN'},field('city','Example City'),field('email','example@example.invalid'),field('pincode','500001')]});
let valid=true,work=build(),copies=[];
const options={mode:'quickpaste',guard:()=>valid,visible:()=>true,clipboard:{writeText:async v=>copies.push(v)}};
const s=new GuidedSession(work,options);
assert.equal(s.current.property,'name');assert.equal(s.display(),'••••••••');assert.equal(s.display(true),'Synthetic One');assert.equal(copies.length,0);
assert.equal(await s.copy(),'copied');assert.deepEqual(copies,['Synthetic One']);assert.equal(work.rows[0][0].element.value,'');
work.rows[0][0].element.value='Incorrect';assert(s.refresh());assert.equal(s.current.status,'mismatch');assert.equal(await s.copy(),'blocked');assert.equal(s.done,0);
work.rows[0][0].element.value='Synthetic One';assert(s.check());assert.equal(s.current.property,'age');assert.equal(s.done,1);
work.rows[0][1].element.value='30';work.rows[0][1].element.validity={valid:false};assert(s.check());assert.equal(s.current.status,'validation-error');assert.equal(s.done,1);
work.rows[0][1].element.validity.valid=true;assert(s.check());assert.equal(s.current.property,'gender');
assert(s.setMode('typeassist'));assert.equal(await s.copy(),'blocked');assert.equal(copies.length,1);
assert.equal(s.entries.find(x=>x.property==='idProofNumber').status,'dependency');
work.rows[0][2].element.value='Female';work.rows[0][3].element.value='Passport';assert(s.check());assert.equal(s.current.property,'idProofNumber');assert.equal(s.display(),'••••••••');
assert.equal(s.entries.find(x=>x.property==='state').status,'dependency');assert.equal(guidedValue(work.general[0]),'India');assert.equal(guidedValue(work.general[1]),'Andhra Pradesh');
work.rows[0][4].element.value='TEST001';assert(s.check());assert.equal(s.current.property,'country');
work.general[0].element.value='India';assert(s.check());assert.equal(s.current.property,'state');
work.rows[0][0].element.value='';assert(s.refresh());assert.equal(s.done,5); // four other pilgrim fields + country
assert(s.skip());assert.notEqual(s.current.property,'state');assert(s.navigate(-1));
valid=false;assert.equal(s.refresh(),false);assert.equal(s.entries.length,0);assert.equal(await s.copy(),'blocked');
// Conflicting saved identity blocks the entire row, not another pilgrim.
valid=true;work=build();work.rows[0][0].element.value='Different Person';
const conflict=new GuidedSession(work,options);assert.equal(conflict.entries[0].status,'existing-conflict');assert.equal(conflict.entries[1].status,'identity-conflict');assert.equal(conflict.current.property,'country');
conflict.navigate(-1);assert.equal(conflict.display(true),'');assert.equal(await conflict.copy(),'blocked');conflict.stop();
// Native selects are manual choices, never clipboard targets.
work=build();work.rows[0][0].element.value='Synthetic One';work.rows[0][1].element.value='30';
work.rows[0][2].element={isConnected:true,tagName:'SELECT',value:'',selectedOptions:[],matches:()=>false};
const choice=new GuidedSession(work,options);assert.equal(choice.current.status,'choice');assert.equal(choice.display(),'Female');assert.equal(await choice.copy(),'blocked');
choice.stop();
const fail=new GuidedSession(build(),{...options,clipboard:{writeText:async()=>{throw Error('denied');}}});assert.equal(await fail.copy(),'clipboard-unavailable');assert(fail.setMode('typeassist'));fail.stop();
let release;const delayed=new GuidedSession(build(),{...options,clipboard:{writeText:()=>new Promise(r=>release=r)}});const copying=delayed.copy();delayed.navigate(1);release();assert.equal(await copying,'changed-after-copy');delayed.stop();
console.log('PASS: guided modes, explicit copy, masking, mismatch, validation, dependencies, navigation, cancellation, conflict, clipboard failure and stale copy guard');
