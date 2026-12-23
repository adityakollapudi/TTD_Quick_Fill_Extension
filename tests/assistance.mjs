import assert from 'node:assert/strict';
import {Workflow,buildPlan} from '../ttd-quickfill/scripts/workflowManager.js';
import {valueMatches} from '../ttd-quickfill/scripts/fieldValidator.js';
import {copyValue} from '../ttd-quickfill/scripts/clipboardManager.js';
import {populate} from '../ttd-quickfill/scripts/quickFill.js';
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
let copied;assert(await copyValue('synthetic',{writeText:async s=>{copied=s;}}));assert.equal(copied,'synthetic');
assert.equal(await copyValue('synthetic',{writeText:async()=>{throw Error('denied');}}),false);
console.log('PASS: verification gate, mappings, missing values, count mismatch, strict identifiers, manual matching, pause, cancellation, structural invalidation, rejected fields, no overwrite, clipboard success/failure');

