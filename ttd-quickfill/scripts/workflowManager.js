import {matchesControl} from './fieldValidator.js';
import {populate,supportedControl} from './quickFill.js';
const generalKeys=['mobileNumber','email','country','state','city','pincode','gothram'];
const rowKeys=['name','age','gender','idProofType','idProofNumber'];
// Adapter authority is supplied by the extension-owned practice page only.
// No production origin or category is authorized for writes in this release.
export function buildPlan(snapshot,booking){
  if(snapshot?.verified!==true||snapshot?.scope!=='practice')throw Error('Live field mapping has not been verified.');
  const profiles=booking?.pilgrims??[];
  if(profiles.length>6||snapshot.rows.length!==profiles.length)throw Error('Passenger count mismatch. Match the saved count and form rows.');
  if(!profiles.length&&!booking.generalDetails)throw Error('No details available.');
  const entries=[];
  function add(fields,keys,record,row){
    for(const property of keys){
      const candidates=fields.filter(f=>f.property===property&&f.confidence>=80&&f.available&&supportedControl(f.element));
      const expected=record?.[property];
      if(property==='gothram'&&!expected)continue;
      const field=candidates.length===1?candidates[0]:null;
      const status=expected===undefined||expected===null||String(expected).trim()===''?'missing':field?'pending':'unavailable';
      entries.push({property,label:field?.label??property,row,expected,element:field?.element,status});
    }
  }
  const keys=snapshot.categoryId==='special'?generalKeys.filter(key=>!['mobileNumber','gothram'].includes(key)||snapshot.general.some(f=>f.property===key&&(f.confidence||f.reason==='Ambiguous controls'))):generalKeys;
  add(snapshot.general,keys,booking.generalDetails,0);
  snapshot.rows.forEach((fields,i)=>add(fields,rowKeys,profiles[i],i+1));
  return entries;
}
const terminal=new Set(['missing','unavailable','skipped']);
export class Workflow {
  constructor(adapter,booking,onChange=()=>{}){
    this.adapter=adapter;this.booking=booking;this.onChange=onChange;
    this.state='IDLE';this.fields=[];this.index=0;this.mode=null;this.generation=0;this.message='';
  }
  reset(){
    this.generation++;this.fields=[];this.snapshot=null;this.index=0;this.state='IDLE';this.mode=null;this.message='';
    try{this.snapshot=this.adapter.scan();this.fields=buildPlan(this.snapshot,this.booking);this.state='READY';}
    catch(error){this.state='FAILED';this.message=error.message;this.snapshot=null;}
    this.emit();
  }
  emit(){this.onChange(this);}
  valid(){
    if(!this.snapshot)return false;
    try{
      const next=this.adapter.scan();
      const flatten=s=>JSON.stringify([s.scope,s.verified,s.structure,s.categoryId,s.rows.length]);
      if(flatten(next)!==flatten(this.snapshot))return false;
      const refs=s=>[...s.general,...s.rows.flat()].map(f=>[f.property,f.element,f.available,f.confidence]);
      const a=refs(next),b=refs(this.snapshot);
      return a.length===b.length&&a.every((r,i)=>r.every((v,j)=>v===b[i][j]));
    }catch{return false;}
  }
  guard(){
    if(this.valid())return true;
    this.generation++;this.state='FAILED';this.message='Form structure changed. Restart and review the mapping.';this.fields=[];this.snapshot=null;this.mode=null;this.emit();return false;
  }
  get current(){return this.fields[this.index];}
  get counts(){
    const count=fields=>({done:fields.filter(f=>f.status==='completed').length,total:fields.length});
    return {general:count(this.fields.filter(f=>!f.row)),pilgrims:count(this.fields.filter(f=>f.row)),all:count(this.fields)};
  }
  recheck(){
    if(!this.guard())return false;
    for(const f of this.fields){
      if(['missing','unavailable'].includes(f.status))continue;
      if(matchesControl(f))f.status='completed';
      else if(f.status==='completed')f.status='pending';
    }
    return true;
  }
  select(index){if(!this.guard())return;this.index=Math.max(0,Math.min(this.fields.length-1,index));this.emit();}
  advance(){
    const pending=f=>!terminal.has(f.status)&&f.status!=='completed';
    let index=this.fields.findIndex((f,i)=>i>this.index&&pending(f));
    if(index<0)index=this.fields.findIndex((f,i)=>i<this.index&&pending(f));
    if(index>=0)this.index=index;
  }
  async start(mode){
    if(!['READY','PAUSED','COMPLETED'].includes(this.state)||!['quickfill','quickpaste','typeassist'].includes(mode)||!this.guard())return;
    this.mode=mode;this.message='';this.state='RUNNING_'+mode.toUpperCase();
    const token=++this.generation,active=()=>token===this.generation&&this.state==='RUNNING_'+mode.toUpperCase();
    if(!this.recheck())return;
    if(mode!=='quickfill'){
      this.index=this.fields.findIndex(f=>f.status!=='completed'&&!terminal.has(f.status));
      if(this.index<0)this.index=0;this.emit();return;
    }
    this.emit();
    for(const f of this.fields){
      if(!active()||!this.guard())return;
      if(f.status!=='pending')continue;
      this.index=this.fields.indexOf(f);
      const result=await populate(f,()=>active()&&this.valid());
      if(!active()||!this.guard())return;
      f.status=result;
      this.emit();
    }
    if(!this.recheck())return;
    this.state=this.counts.all.done===this.counts.all.total?'COMPLETED':'PAUSED';
    this.message=this.state==='PAUSED'?'Some fields need manual input. Select Quick Paste or Type Assist.':'All planned fields match.';
    this.emit();
  }
  check(){
    if(!['RUNNING_QUICKPASTE','RUNNING_TYPEASSIST','PAUSED'].includes(this.state)||!this.recheck())return;
    if(this.current?.status==='completed'){this.message='Value matches.';this.advance();}
    else this.message='Value does not match yet. Review and retry.';
    if(this.counts.all.total&&this.counts.all.done===this.counts.all.total)this.state='COMPLETED';
    this.emit();
  }
  skip(){if(!this.current||!this.guard())return;if(this.current.status!=='completed')this.current.status='skipped';this.advance();this.emit();}
  pause(){if(!this.state.startsWith('RUNNING'))return;this.generation++;this.state='PAUSED';this.emit();}
  cancel(){this.generation++;this.state='CANCELLED';this.fields=[];this.snapshot=null;this.mode=null;this.index=0;this.message='Cancelled. Existing form values were not changed.';this.emit();}
}
