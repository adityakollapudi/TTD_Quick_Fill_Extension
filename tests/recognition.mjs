import assert from 'node:assert/strict';
import '../ttd-quickfill/scripts/categoryAdapters.js';
import '../ttd-quickfill/scripts/pageRecognizer.js';
import '../ttd-quickfill/scripts/messageValidator.js';
import '../ttd-quickfill/scripts/fieldMapper.js';
import '../ttd-quickfill/scripts/passengerRowDetector.js';
import '../ttd-quickfill/scripts/formDetector.js';
import {validateMapping} from '../ttd-quickfill/scripts/mappingValidator.js';
const f=globalThis.TTDRecognition;
const real='https://ttdevasthanams.ap.gov.in/apd/slot-booking?flow=apd';
assert.equal(f.recognize(real,['Angapradakshinam']).verifiedRoute,true);
assert.equal(f.recognize(real,['No booking']).category,null);
assert.equal(f.recognize('https://ttdevasthanams.ap.gov.in.evil.example',['Angapradakshinam']).website,false);
assert.equal(f.recognize(real,['Srivani','Group Seva']).category,null);
assert.equal(f.recognize(real,['Srivani']).verifiedRoute,false);
const sed='https://ttdevasthanams.ap.gov.in/pilgrim-details?from=sed&flow=sed&flowIdentifier=sed';
assert.equal(f.recognize(sed,['Special Entry Darshan Availability']).id,'special');
assert.equal(f.recognize(sed,['Special Entry Darshan Availability']).verifiedRoute,true);
assert.equal(f.recognize(sed,[]).id,'special');
assert.equal(f.recognize(sed,['Group Seva']).category,null);
assert.equal(f.recognize(sed+'&flow=other',[]).category,null);
assert.equal(f.match([['Photo ID Number',100]],f.pilgrim).property,'idProofNumber');
assert.equal(f.match([['Age',65]],f.pilgrim),null);
assert.equal(f.match([['Age',100],['Gender',85]],f.pilgrim),null);
const address=(overrides={},url=sed)=>({id:'0',ownerDocument:{location:{href:url}},matches:s=>s==='input.floating-input',getAttribute:k=>({type:'text',autocomplete:'password',name:'state',label:'State',...overrides})[k]??null});
assert(f.safeControl(address()));assert(f.safeControl(address({name:'country',label:'Country'})));
assert(!f.safeControl(address({type:'password'})));assert(!f.safeControl(address({name:'password'})));assert(!f.safeControl(address({},real)));assert(!f.safeControl(address({label:'Password'})));
const row=Object.keys(f.pilgrim).map(property=>({property,confidence:100,available:true}));
const general=Object.keys(f.general).filter(k=>k!=='gothram').map(property=>({property,confidence:100,available:true}));
const match={status:'form',general,rows:[row,row]};
assert.equal(validateMapping(match,{pilgrims:[{},{}]}).complete,true);
assert.equal(validateMapping(match,{pilgrims:[{}]}).order[0].savedIndex,null);
assert.equal(validateMapping(match,{pilgrims:[]}).mismatch,true);
assert.equal(validateMapping({...match,rows:[row.slice(1)]},{pilgrims:[{}]}).order[0].savedIndex,null);
assert.equal(validateMapping({...match,rows:[row.slice(1)]},{pilgrims:[{}]}).complete,false);
assert.equal(validateMapping({...match,general:general.slice(1)},{pilgrims:[{},{}]}).complete,false);
const sedGeneral=general.filter(x=>x.property!=='mobileNumber');
assert.equal(validateMapping({id:'special',status:'form',general:sedGeneral,rows:[row]},{pilgrims:[{}]}).complete,true);
assert.equal(validateMapping({id:'special',status:'form',general:[...sedGeneral,{property:'mobileNumber',confidence:0,available:false,reason:'Ambiguous controls'}],rows:[row]},{pilgrims:[{}]}).complete,false);
// Realistic row-boundary fixture with no external DOM dependencies.
const oldMap=f.mapControls,oldVisible=f.visible,oldSafe=f.safeControl;
f.visible=()=>true;f.safeControl=()=>true;
const keys=Object.keys(f.pilgrim);
function node(children=[],attrs={},property=null){
  const n={children,property,getAttribute:k=>attrs[k]??null,hasAttribute:k=>Object.hasOwn(attrs,k),
    contains:e=>e===n||children.some(c=>c.contains(e)),querySelectorAll:s=>{
      const all=children.flatMap(c=>[c,...c.descendants()]);
      if(s===f.selector)return all.filter(c=>c.property);
      if(s.includes('data-passenger-row'))return all.filter(c=>c.hasAttribute('data-passenger-row'));
      return [];
    },descendants:()=>children.flatMap(c=>[c,...c.descendants()]),querySelector(s){return this.querySelectorAll(s)[0]||null;}};
  for(const child of children)child.parentElement=n;
  return n;
}
const makeControls=(index=null)=>keys.map(k=>node([],index===null?{}:{name:'pilgrims['+index+'].'+k},k));
f.mapControls=(root,dictionary,header,include,subset)=>keys.map(property=>{
  const matches=(subset??root.querySelectorAll(f.selector)).filter(x=>x.property===property);
  return matches.length===1?{property,confidence:100,available:true,...(include?{element:matches[0]}:{})}:{property,confidence:0,available:false,reason:matches.length?'Ambiguous controls':'Unresolved'};
});
for(let count=1;count<=6;count++){
  const flat=node(Array.from({length:count},()=>node(makeControls())));
  const result=f.detectRows(flat,true,true);
  assert.equal(result.rows.length,count);
  assert.equal(new Set(result.rows.flat().map(x=>x.element)).size,5*count);
  assert.equal(result.strategy,count===1?'single':'structure');
  const explicit=node(Array.from({length:count},()=>node(makeControls(),{'data-passenger-row':''})));
  assert.equal(f.detectRows(explicit).rows.length,count);
  const indexed=node(Array.from({length:count},(_,i)=>makeControls(i)).flat());
  assert.equal(f.detectRows(indexed).strategy,'indexed');
  assert.equal(f.detectRows(indexed).rows.length,count);
}
const flat=node(makeControls());assert.equal(f.rows(flat).length,1);
const partial=node(makeControls().filter(x=>!['gender','idProofType'].includes(x.property)));
assert.equal(f.rows(partial,false,true).length,1);assert.equal(f.rows(partial).length,0);
const ungrouped=node([...makeControls(),...makeControls()]);assert.equal(f.detectRows(ungrouped).issue,'ambiguous');
const orphan=node([node(makeControls()),node(makeControls()),node([],{},'name')]);assert.equal(f.detectRows(orphan).issue,'ambiguous');
const tooMany=node(Array.from({length:7},()=>node(makeControls())));assert.equal(f.detectRows(tooMany).issue,'row-limit');
assert.equal(f.detectRows(node([...makeControls(0),...makeControls(2)])).issue,'ambiguous');
assert.deepEqual(f.indexedIdentity(node([],{name:'passengers[1][idProofNumber]'})),{index:1,property:'idProofNumber'});
assert.deepEqual(f.indexedIdentity(node([],{name:'pilgrim_2_age',id:'pilgrim_3_age'})),{conflict:true});
// Count extraction is limited to the visible Darshan Details label/value group.
const label={textContent:'No. of Tickets',childElementCount:0},value={textContent:'3',querySelector:()=>null};
const countGroup={children:[label,value]};label.parentElement=countGroup;
const heading={textContent:'Darshan Details'},summary={querySelectorAll:s=>s.startsWith('label,')?[label]:[]};heading.parentElement=summary;
const root={querySelectorAll:()=>[heading]};
assert.equal(f.ticketSummary(root).count,3);value.textContent='2';assert.equal(f.ticketSummary(root).count,2);
countGroup.children.push({textContent:'4',querySelector:()=>null});assert.equal(f.ticketSummary(root).ambiguous,true);
f.visible=oldVisible;f.safeControl=oldSafe;f.mapControls=oldMap;
// Exercise the real field mapper rather than the row detector's mock.
globalThis.getComputedStyle=()=>({visibility:'visible'});
const radioContainer={querySelectorAll:()=>radios};
const radios=['Male','Female','Other'].map(label=>({name:'pilgrims[0].gender',tagName:'INPUT',type:'radio',id:'',parentElement:radioContainer,
  ownerDocument:{getElementById:()=>null},labels:[{nodeType:1,matches:()=>false,childNodes:[{nodeType:3,textContent:label}],textContent:label}],
  getAttribute:k=>k==='name'?'pilgrims[0].gender':k==='type'?'radio':null,closest:()=>null,matches:()=>false,getClientRects:()=>[{}]}));
const radioMapped=f.mapControls(radioContainer,f.pilgrim,()=>null,true).find(x=>x.property==='gender');
assert.equal(radioMapped.type,'input:radio');assert.deepEqual(radioMapped.elements,radios);
const radioMetadata=f.mapControls(radioContainer,f.pilgrim).find(x=>x.property==='gender');assert(!Object.hasOwn(radioMetadata,'elements'));assert(!Object.hasOwn(radioMetadata,'element'));
console.log('PASS: route, domain, semantic mapping, 1–6 row layouts, indexed names, disjoint controls, ambiguity and count limits');
