// Keep raw booking records inaccessible to content scripts.
chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'}).catch(()=>{});
const official = 'https://ttdevasthanams.ap.gov.in';
function officialTab(url) {
  try{return new URL(url).origin===official;}catch{return false;}
}
chrome.runtime.onMessage.addListener((message,sender,reply)=>{
  if(sender.id!==chrome.runtime.id) return;
  if(message?.type==='ttd:changed' && officialTab(sender.url) && sender.tab){
    // Content script messages also reach any open popup. No personal data is included.
    return;
  }
  if(message?.type!=='ttd:status' || sender.url!==chrome.runtime.getURL('popup/popup.html')) return;
  (async()=>{
    const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    if(!tab?.id||!officialTab(tab.url)) return {website:false,status:'outside'};
    try {
      const result=await chrome.tabs.sendMessage(tab.id,{type:'ttd:scan'},{frameId:0});
      return result&&result.website?result:{website:true,status:'unavailable'};
    } catch {return {website:true,status:'unavailable'};}
  })().then(reply,()=>reply({status:'unavailable'}));
  return true;
});
