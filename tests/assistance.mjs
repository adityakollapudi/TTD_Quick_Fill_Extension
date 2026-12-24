import assert from 'node:assert/strict';
import {Workflow,buildPlan} from '../ttd-quickfill/scripts/workflowManager.js';
import {valueMatches} from '../ttd-quickfill/scripts/fieldValidator.js';
import {copyValue} from '../ttd-quickfill/scripts/clipboardManager.js';
import {populate,populateLive,populateTtdChoice} from '../ttd-quickfill/scripts/quickFill.js';
assert(valueMatches('name','Example  Name','Example Name'));
assert(!valueMatches('idProofNumber','TEST0001','TEST0002'));
assert(!valueMatches('idProofNumber','TEST0001','test0001'));
assert(!valueMatches('mobileNumber','9000000000','9000000001'));
assert(valueMatches('email','A@example.invalid','A@EXAMPLE.INVALID'));
class Input{
  constructor(){this.isConnected=true;this.tagName='INPUT';this.type='text';this._value='';this.ownerDocument={defaultView:{HTMLInputElement:Input,Event}};}
  matches(){return false;}
  get value(){return this._value;}set value(v){this._value=v;}
  dispatchEvent(){if(this.reject)this.value='';}
}
const field=property=>({property,label:property,confidence:100,available:true,element:new Input()});
const general=['mobileNumber','email','country','state','city','pincode','gothram'].map(field);
const rows=Array.from({length:2},()=>['name','age','gender','idProofType','idProofNumber'].map(field));
const booking={generalDetails:Object.fromEntries(general.map(f=>[f.property,'Example'])),pilgrims:rows.map((r,i)=>Object.fromEntries(r.map(f=>[f.property,'Profile'+i])))};
let snapshot={scope:'practice',verified:true,structure:'fixture',general,rows};
assert.throws(()=>buildPlan({...snapshot,verified:false},booking),/verified/);
assert.throws(()=>buildPlan({...snapshot,scope:'official'},booking),/verified/);
assert.throws(()=>buildPlan({...snapshot,rows:rows.slice(1)},booking),/mismatch/);
assert.equal(buildPlan(snapshot,{...booking,generalDetails:null}).filter(x=>x.status==='missing').length,6);
assert.equal(buildPlan(snapshot,booking).filter(x=>x.row===2&&x.expected==='Profile1').length,5);
const sedSnapshot={...snapshot,categoryId:'special',general:general.filter(x=>!['mobileNumber','gothram'].includes(x.property)),rows:[rows[0]]};
const sedBooking={...booking,pilgrims:[booking.pilgrims[0]]};
assert.equal(buildPlan(sedSnapshot,sedBooking).length,10);
assert.throws(()=>buildPlan({...sedSnapshot,scope:'official'},sedBooking),/verified/);
const sedFresh={...sedSnapshot,general:sedSnapshot.general.map(x=>field(x.property)),rows:[sedSnapshot.rows[0].map(x=>field(x.property))]};
const sedWorkflow=new Workflow({scan:()=>sedFresh},sedBooking);
sedWorkflow.reset();await sedWorkflow.start('quickfill');
assert.equal(sedWorkflow.state,'COMPLETED');assert.deepEqual(sedWorkflow.counts.all,{done:10,total:10});
const wf=new Workflow({scan:()=>snapshot},booking);wf.reset();assert.equal(wf.state,'READY');
await wf.start('quickpaste');general[0].element.value='wrong';wf.check();assert.equal(wf.counts.all.done,0);
general[0].element.value='Example';wf.check();assert.equal(wf.counts.all.done,1);assert.equal(wf.index,1);
wf.pause();await wf.start('typeassist');assert.equal(wf.counts.all.done,1);
general[1].element.value='Example';wf.check();assert.equal(wf.counts.all.done,2);
// A previously completed field can become pending while a later field is active.
general[0].element.value='';assert(wf.recheck());assert.equal(wf.counts.all.done,1);
wf.index=wf.fields.length-1;wf.advance();assert.equal(wf.index,0);
snapshot={...snapshot,rows:rows.slice(1)};wf.check();assert.equal(wf.state,'FAILED');assert.equal(wf.fields.length,0);
snapshot={...snapshot,rows};wf.reset();wf.cancel();assert.equal(wf.state,'CANCELLED');
wf.reset();assert.equal(wf.state,'READY');
const run=wf.start('quickfill');
const generation=wf.generation;
await wf.start('quickfill');assert.equal(wf.generation,generation);
wf.cancel();await run;assert.equal(wf.state,'CANCELLED');assert.equal(wf.fields.length,0);
const item={...field('name'),expected:'Example'};
assert.equal(await populate(item,()=>true,async()=>{}),'completed');
item.element.value='existing';assert.equal(await populate(item,()=>true,async()=>{}),'manual');assert.equal(item.element.value,'existing');
item.element.value='';item.element.reject=true;assert.equal(await populate(item,()=>true,async()=>{}),'rejected');
assert.equal(await populate(item,()=>false,async()=>{}),'unavailable');
// Browser editing path: one insertion only, correct active element, no overwrite or forced retry.
const native={...field('name'),expected:'Sample Person'};let edits=0;
native.element.focus=()=>{native.element.ownerDocument.activeElement=native.element;};
native.element.ownerDocument.execCommand=(command,ui,value)=>{assert.equal(command,'insertText');assert.equal(ui,false);edits++;native.element.value=value;return true;};
assert.equal(await populateLive(native,()=>true,async()=>{}),'completed');assert.equal(edits,1);
native.element.value='Other Person';assert.equal(await populateLive(native,()=>true,async()=>{}),'manual');assert.equal(edits,1);
native.element.value='';native.element.ownerDocument.execCommand=()=>{edits++;return false;};
assert.equal(await populateLive(native,()=>true,async()=>{}),'rejected');assert.equal(edits,2);assert.equal(native.element.value,'');
// Exact observed readonly SED widget: choose a visible option, never write its input.
const choice={...field('gender'),expected:'Male'};const ce=choice.element;let opened=false;let selections=0;
ce.ownerDocument.location={href:'https://ttdevasthanams.ap.gov.in/pilgrim-details?from=sed&flow=sed&flowIdentifier=sed'};
ce.matches=s=>s==='input.floating-input[readonly][autocomplete="off"]';ce.getAttribute=k=>({name:'gender',label:'Gender'})[k];
const options=['Female','Male','Transgender'].map(textContent=>({textContent,matches:()=>false,click:()=>{selections++;ce.value=textContent;opened=false;}}));
const menu={querySelectorAll:()=>options};ce.parentElement={querySelectorAll:s=>s==='.dropdown_scroll'?(opened?[menu]:[]):[ce]};ce.click=()=>{opened=true;};
assert.equal(await populateTtdChoice(choice,()=>true,()=>true,async()=>{}),'completed');assert.equal(selections,1);
assert.equal(await populateTtdChoice({...choice,expected:'Female'},()=>true,()=>true,async()=>{}),'manual');assert.equal(selections,1);
ce.value='';assert.equal(await populateTtdChoice({...choice,expected:'Other'},()=>true,()=>true,async()=>{}),'manual');assert.equal(selections,1);
// Real floating widgets can open on focus rather than a click alone.
ce.focus=()=>{opened=true;};ce.click=()=>{throw Error('must not toggle an already open menu');};
assert.equal(await populateTtdChoice(choice,()=>true,()=>true,async()=>{}),'completed');assert.equal(selections,2);
// Other revisions use a sibling dropdown icon; it must be unique and visible.
ce.value='';ce.focus=()=>{};ce.click=()=>{};
const icon={click:()=>{opened=true;}};
ce.parentElement.querySelectorAll=s=>s==='.dropdown_scroll'?(opened?[menu]:[]):s==='img[alt="dropdown icon"]'?[icon]:[ce];
assert.equal(await populateTtdChoice(choice,()=>true,()=>true,async()=>{}),'completed');assert.equal(selections,3);
let copied;assert(await copyValue('synthetic',{writeText:async s=>{copied=s;}}));assert.equal(copied,'synthetic');
assert.equal(await copyValue('synthetic',{writeText:async()=>{throw Error('denied');}}),false);
console.log('PASS: verification gate, mappings, missing values, count mismatch, strict identifiers, manual matching, pause, cancellation, structural invalidation, rejected fields, no overwrite, clipboard success/failure');

