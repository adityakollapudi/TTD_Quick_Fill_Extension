import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import '../ttd-quickfill/scripts/messageValidator.js';
class Input{constructor(){this.isConnected=true;this.tagName='INPUT';this.type='text';this._value='';this.ownerDocument={defaultView:{HTMLInputElement:Input,Event}};}matches(){return false;}get value(){return this._value;}set value(v){this._value=v;}dispatchEvent(){return true;}}
const generalLabels={email:'email address',city:'city',state:'state',country:'country',pincode:'pincode'},rowLabels={name:'name',age:'age',gender:'gender',idProofType:'photo id proof',idProofNumber:'photo id number'};
const mapped=labels=>Object.entries(labels).map(([property,label])=>({property,label,confidence:100,available:true,type:'input:text',required:true,element:new Input()}));
const general=mapped(generalLabels),row=mapped(rowLabels),strip=fields=>fields.map(({element,...rest})=>rest);
const report={website:true,id:'special',category:'Special Entry Darshan',verifiedRoute:true,status:'form',general:strip(general),rows:[strip(row)],provisional:true,selectionSection:false,selection:[]};
const g={contains:()=>false},p={contains:()=>false};
globalThis.document={hidden:false};globalThis.location={href:'https://ttdevasthanams.ap.gov.in/pilgrim-details?from=sed&flow=sed&flowIdentifier=sed'};globalThis.window={};window.top=window;
globalThis.TTDRecognition={general:{},detect:()=>report,section:(doc,names)=>names.includes('general details')?g:p,mapControls:()=>general,rows:()=>[row],visible:()=>true};
globalThis.chrome={runtime:{getURL:path=>pathToFileURL(resolve('ttd-quickfill',path)).href}};
await import('../ttd-quickfill/scripts/liveFill.js');
const request={type:'ttd:sed-fill',mapping:report,general:{email:'sample@example.invalid',city:'Example City',state:'Example State',country:'India',pincode:'500001'},pilgrims:[{name:'Sample Pilgrim',age:25,gender:'Other',idProofType:'Passport',idProofNumber:'TEST1234'}]};
const m=globalThis.TTDMessages;assert(m.sedFill(request));assert(!m.sedFill({...request,pilgrims:[]}));assert(!m.sedFill({...request,general:{...request.general,otp:'123'}}));assert(!m.sedFill({...request,mapping:{...report,verifiedRoute:false}}));
const reorder=x=>Array.isArray(x)?x.map(reorder):x&&typeof x==='object'?Object.fromEntries(Object.entries(x).reverse().map(([key,value])=>[key,reorder(value)])):x;
assert(m.sameReport(report,reorder(report)));assert(!m.sameReport(report,{...report,rows:[]}));
const run=()=>TTDLiveFill.fill(request);
const result=await run();assert.deepEqual(result,{status:'complete',done:10,total:10,counts:{completed:10}});assert.equal(row[0].element.value,'Sample Pilgrim');
for(const field of [...general,...row])field.element.value='';row[0].element.value='Existing Person';const conflict=await run();assert.equal(conflict.status,'partial');assert.equal(row[0].element.value,'Existing Person');assert.equal(row[1].element.value,'');assert.equal(conflict.done,5);
assert.deepEqual(conflict.conflictingRows,[{row:1,fields:['name']}]);
// A mismatched manually selected gender must not silently mix identities.
const genderField=row.find(x=>x.property==='gender').element,proofField=row.find(x=>x.property==='idProofType').element;
const maleRequest={...request,pilgrims:[{...request.pilgrims[0],gender:'Male'}]};
for(const field of [...general,...row])field.element.value='';genderField.value='Female';proofField.value='Passport';
const genderConflict=await TTDLiveFill.fill(maleRequest);
assert.deepEqual(genderConflict.conflictingRows,[{row:1,fields:['gender']}]);assert.equal(row[0].element.value,'');assert.equal(row[1].element.value,'');assert.equal(genderField.value,'Female');
// Correcting the manual choice allows the remaining blank fields to fill.
genderField.value='Male';const corrected=await TTDLiveFill.fill(maleRequest);assert.equal(corrected.status,'complete');assert.equal(row[0].element.value,'Sample Pilgrim');assert.equal(row[1].element.value,'25');
// A readonly mapped dropdown still must be checked for conflicts.
for(const field of [...general,...row])field.element.value='';proofField.value='Aadhaar Card';proofField.matches=selector=>selector===':disabled,[readonly],[aria-disabled="true"]';
const proofConflict=await TTDLiveFill.fill(maleRequest);assert.deepEqual(proofConflict.conflictingRows,[{row:1,fields:['idProofType']}]);assert.equal(row[0].element.value,'');assert.equal(row[1].element.value,'');assert.equal(proofField.value,'Aadhaar Card');proofField.matches=()=>false;
for(const field of [...general,...row])field.element.value='';const originalURL=location.href;location.href='https://ttdevasthanams.ap.gov.in/booking-history';assert.equal((await run()).status,'unavailable');assert.equal(row[0].element.value,'');location.href=originalURL;
document.hidden=true;assert.equal((await run()).status,'changed');document.hidden=false;
// Unrecognized dropdowns and general controls must not prevent safe native entry.
for(const field of [...general,...row])field.element.value='';
const partialFields=(fields,missing)=>fields.map(x=>missing.includes(x.property)?{property:x.property,label:x.label,confidence:0,available:false,reason:'Unresolved'}:x);
const partialGeneral=partialFields(general,['state','country']),partialRow=partialFields(row,['gender','idProofType']);
const partialReport={...report,general:strip(partialGeneral),rows:[strip(partialRow)]};
TTDRecognition.detect=()=>partialReport;TTDRecognition.mapControls=()=>partialGeneral;TTDRecognition.rows=()=>[partialRow];
assert.deepEqual(await TTDLiveFill.fill({...request,mapping:partialReport}),{status:'partial',done:5,total:10,counts:{completed:5,unavailable:1}});
assert.equal(row.find(x=>x.property==='idProofNumber').element.value,'');
assert.equal(row.find(x=>x.property==='name').element.value,'Sample Pilgrim');
assert(!m.sedFill({...request,mapping:{...partialReport,rows:[strip(partialFields(partialRow,['name']))]}}));
TTDRecognition.detect=()=>report;TTDRecognition.mapControls=()=>general;TTDRecognition.rows=()=>[row];
console.log('PASS: production SED fill (synthetic DOM), 10/10, existing identity conflict, exact route, malformed payload and hidden-tab guard');

// Verify reconnection, document binding, trusted sender, and exact route in the worker.
const {readFileSync}=await import('node:fs');const vm=await import('node:vm');
let handler,active={id:1,url:originalURL},sent=[],attached=false,scanReport=report,deny=false;
const chromeMock={storage:{local:{setAccessLevel:async()=>{}}},runtime:{id:'test',getURL:p=>'chrome-extension://test/'+p,onInstalled:{addListener(){}},onStartup:{addListener(){}},onMessage:{addListener(fn){handler=fn;}}},tabs:{query:async()=>[active]},scripting:{executeScript:async options=>{
 if(deny)throw Error('denied');
 if(options.files){sent.push('attach');attached=true;assert.equal(options.target.frameIds[0],0);return [{frameId:0}];}
 if(options.func.name==='probe'){sent.push('probe');return [{documentId:'document-1',result:attached?{state:'ok',report:scanReport}:{state:'missing'}}];}
 if(options.func.name==='performFill'){sent.push('fill');assert.equal(options.target.documentIds[0],'document-1');assert.equal(options.args[0].type,'ttd:sed-fill');return [{result:{status:'complete',done:10,total:10}}];}
 throw Error('unexpected operation');
}}};
vm.runInContext(readFileSync('ttd-quickfill/background/service-worker.js','utf8'),vm.createContext({chrome:chromeMock,TTDMessages:m,importScripts(){}}));
const trusted={id:'test',url:'chrome-extension://test/popup/popup.html'};
const ask=(message,sender=trusted)=>new Promise(resolve=>{if(handler(message,sender,resolve)!==true)resolve(undefined);});
assert.equal((await ask({type:'ttd:status'})).id,'special');assert.deepEqual(sent,['probe','attach','probe']);
assert.equal((await ask(request)).status,'complete');assert.deepEqual(sent,['probe','attach','probe','probe','fill']);
assert.equal(await ask(request,{...trusted,id:'other'}),undefined);active={id:1,url:'https://ttdevasthanams.ap.gov.in/booking-history'};assert.equal((await ask(request)).status,'outside');assert.equal(sent.length,5);
active={id:1,url:originalURL};scanReport={...report,rows:[]};assert.equal((await ask(request)).status,'changed');assert.equal(sent.at(-1),'probe');
scanReport={...report,unexpected:'bad'};assert.equal((await ask({type:'ttd:status'})).status,'unsupported-metadata');deny=true;assert.equal((await ask({type:'ttd:status'})).status,'access-denied');
console.log('PASS: reattach without page reload, document-bound fill, trusted popup, exact SED route, changed mapping and connection diagnostics');
