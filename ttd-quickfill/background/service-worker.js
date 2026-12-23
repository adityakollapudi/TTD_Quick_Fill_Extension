importScripts('../scripts/messageValidator.js');
const m=globalThis.TTDMessages;
const protect=()=>chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'});
// Restrict local storage on startup/install and every worker restart.
let protection=protect().then(()=>true,()=>false);
chrome.runtime.onInstalled.addListener(()=>{protection=protect().then(()=>true,()=>false);});
chrome.runtime.onStartup.addListener(()=>{protection=protect().then(()=>true,()=>false);});
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
  if(!m.request(message,'ttd:status')||!m.popup(sender,chrome.runtime.id,chrome.runtime.getURL('popup/popup.html')))return;
  (async()=>{
    if(!await protection)return {status:'unavailable'};
    const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    if(!Number.isInteger(tab?.id)||!m.origin(tab.url))return {website:false,status:'outside'};
    try{
      const result=await chrome.tabs.sendMessage(tab.id,{type:'ttd:scan'},{frameId:0});
      const [current]=await chrome.tabs.query({active:true,currentWindow:true});
      if(current?.id!==tab.id||current.url!==tab.url)return {status:'unavailable'};
      return m.report(result)||{website:true,status:'unavailable'};
    }catch{return {website:true,status:'unavailable'};}
  })().then(reply,()=>reply({status:'unavailable'}));
  return true;
});
