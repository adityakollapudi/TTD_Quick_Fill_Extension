importScripts('../scripts/messageValidator.js');
const m=globalThis.TTDMessages;
const protect=()=>chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'});
let protection=protect().then(()=>true,()=>false);
chrome.runtime.onInstalled.addListener(()=>{protection=protect().then(()=>true,()=>false);});
chrome.runtime.onStartup.addListener(()=>{protection=protect().then(()=>true,()=>false);});
const files=['scripts/messageValidator.js','scripts/categoryAdapters.js','scripts/pageRecognizer.js','scripts/fieldMapper.js','scripts/passengerRowDetector.js','scripts/formDetector.js','scripts/liveFill.js','scripts/content.js'];
const top=tabId=>({tabId,frameIds:[0]});
async function sameTab(tab){const [current]=await chrome.tabs.query({active:true,currentWindow:true});return current?.id===tab.id&&current.url===tab.url&&m.origin(current.url);}
// executeScript runs in this extension's isolated world. No page-context code,
// page reload, personal values or booking actions are involved in this probe.
function probe(){
 const f=globalThis.TTDRecognition;
 if(globalThis.TTDContentProtocol!==21||!f?.detect||!globalThis.TTDMessages||!globalThis.TTDLiveFill)return {state:'missing'};
 try{return {state:'ok',report:f.detect(document,location.href)};}catch{return {state:'scan-error'};}
}
async function getForm(tab){
 let entry;
 try{[entry]=await chrome.scripting.executeScript({target:top(tab.id),world:'ISOLATED',func:probe});}
 catch{return {status:'access-denied'};}
 if(entry?.result?.state==='missing'){
   if(!await sameTab(tab))return {status:'changed'};
   try{await chrome.scripting.executeScript({target:top(tab.id),world:'ISOLATED',files});
      [entry]=await chrome.scripting.executeScript({target:top(tab.id),world:'ISOLATED',func:probe});}
   catch{return {status:'attach-failed'};}
 }
 if(!await sameTab(tab))return {status:'changed'};
 if(entry?.result?.state==='scan-error')return {status:'scan-error'};
 if(entry?.result?.state!=='ok')return {status:'attach-failed'};
 const report=m.report(entry.result.report);
 return report?{status:'connected',report,documentId:entry.documentId}:{status:'unsupported-metadata'};
}
async function performFill(serialized){
 let request;
 try{request=JSON.parse(serialized);}catch{return {status:'changed',reason:'protocol-payload',done:0,total:0};}
 if(globalThis.TTDContentProtocol!==21)return {status:'changed',reason:'protocol-version',done:0,total:0};
 if(globalThis.TTDMessages?.liveCategory(location.href)!==request.mapping?.id)return {status:'changed',reason:'protocol-route',done:0,total:0};
 if(!(globalThis.TTDMessages.sedFill(request)||globalThis.TTDMessages.sedAssist(request)))return {status:'changed',reason:'protocol-payload',done:0,total:0};
 return globalThis.TTDLiveFill.stage(request);
}
async function inspectChoices(){
 if(!globalThis.TTDMessages?.liveRoute(location.href))return [];
 return globalThis.TTDLiveFill?.stage(null,true)??{status:'unavailable'};
}
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
 if(!m.popup(sender,chrome.runtime.id,chrome.runtime.getURL('popup/popup.html')))return;
 const fill=m.sedFill(message)||m.sedAssist(message);
 const inspect=m.request(message,'ttd:choice-check');
 if(!fill&&!inspect&&!m.request(message,'ttd:status'))return;
 (async()=>{
  if(!await protection)return {status:'storage-unavailable'};
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  if(!Number.isInteger(tab?.id)||!m.origin(tab.url))return {website:false,status:'outside'};
  if((fill&&m.liveCategory(tab.url)!==message.mapping.id)||(inspect&&!m.liveRoute(tab.url)))return {status:'outside'};
  const found=await getForm(tab);
  if(found.status!=='connected')return {status:found.status};
  if(inspect){
   if(!await sameTab(tab))return {status:'changed'};
   const target=found.documentId?{tabId:tab.id,documentIds:[found.documentId]}:top(tab.id);
   const [entry]=await chrome.scripting.executeScript({target,world:'ISOLATED',func:inspectChoices});
   return {status:entry?.result?.status==='prepared'?'prepared':'unavailable'};
  }
  if(!fill)return found.report;
  if(!await sameTab(tab))return {status:'changed',reason:'active-tab'};
  if(!m.sameFormStructure(found.report,message.mapping))return {status:'changed',reason:'rescan'};
  const fresh={...message,mapping:found.report};
 if(!(m.sedFill(fresh)||m.sedAssist(fresh)))return {status:'changed',reason:'worker-payload'};
  // Transport as JSON text: scripting argument conversion can omit explicit null
 // members. The strict report requires nullable count metadata to round-trip.
 // Bind entry to the scanned document where supported (otherwise frame zero).
  const target=found.documentId?{tabId:tab.id,documentIds:[found.documentId]}:top(tab.id);
  try{const [entry]=await chrome.scripting.executeScript({target,world:'ISOLATED',func:performFill,args:[JSON.stringify(fresh)]});return entry?.result??{status:'unavailable'};}
  catch{return {status:'unavailable'};}
 })().then(reply,()=>reply({status:'unavailable'}));return true;
});
