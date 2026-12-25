(()=>{
  // An already-open tab can be reattached after an extension reload. Do not leave
  // duplicate observers or runtime listeners in the same isolated world.
  try{globalThis.TTDContentCleanup?.();}catch{}
  const f=globalThis.TTDRecognition,m=globalThis.TTDMessages;
  let timer,signature,active=false;
  const scan=()=>f.detect(document,location.href);
  const options={subtree:true,childList:true,characterData:true,attributes:true,
    attributeFilter:['hidden','aria-hidden','aria-disabled','aria-required','aria-label','aria-labelledby','required','role','name','id','type','disabled','readonly','class','style','formcontrolname','placeholder','autocomplete','label','for','data-passenger-row','colspan','rowspan']};
  function scope(id){
    observer.disconnect();
    if(!active)return;
    const adapter=globalThis.TTDCategoryAdapters.get(id);const general=adapter?f.section(document,adapter.general,id==='arjitha'):null,pilgrim=adapter?f.section(document,adapter.members,id==='arjitha'):null;
    const sections=[...new Set([general,pilgrim,adapter?f.section(document,adapter.selection):null,adapter?.applicant.length?f.section(document,adapter.applicant):null,adapter?.address.length?f.section(document,adapter.address):null,adapter?.live?f.ticketSummary(document,id).section:null,id==='arjitha'?f.ticketSummary(document,id,'tickets').section:null].filter(Boolean))];
    const main=document.querySelector('main,[role="main"]')||document.body;
    // Discovery watches child changes only until sections exist. Once recognized,
    // expensive attribute/text monitoring is limited to sections, headings and their ancestry.
    if(!sections.length){if(main)observer.observe(main,{subtree:true,childList:true,characterData:true});return;}
    for(const section of sections)observer.observe(section,options);
    const ancestors=new Set();
    for(const section of sections)for(let p=section.parentElement;p;p=p.parentElement)ancestors.add(p);
    for(const p of ancestors)if(!sections.includes(p))observer.observe(p,{childList:true,attributes:true,attributeFilter:['class','style','hidden','aria-hidden']});
    if((!general||!pilgrim)&&main&&!sections.includes(main))observer.observe(main,{subtree:true,childList:true,characterData:true});
    for(const h of document.querySelectorAll('h1,h2,h3,[role="heading"]'))if(!sections.some(s=>s.contains(h)))observer.observe(h,{childList:true,characterData:true,subtree:true});
  }
  function publish(){
    if(!active)return;
    try{const next=scan(),key=JSON.stringify(next);
      scope(next.id);
      if(key!==signature){signature=key;chrome.runtime.sendMessage({type:'ttd:changed'}).catch(()=>{});}
    }catch{/* The explicit worker probe reports a fixed diagnostic code. */}
  }
  const schedule=()=>{if(active&&!timer)timer=setTimeout(()=>{timer=null;publish();},250);};
  const observer=new MutationObserver(schedule);
  const respond=(message,sender,sendResponse)=>{
    if(!active||!m.worker(sender,chrome.runtime.id,chrome.runtime.getURL('')))return;
    if(m.request(message,'ttd:scan')){sendResponse(scan());return;}
    if(m.sedFill(message)&&m.liveCategory(location.href)===message.mapping.id&&globalThis.TTDLiveFill){
      globalThis.TTDLiveFill.fill(message).then(sendResponse,()=>sendResponse({status:'unavailable',done:0,total:0}));return true;
    }
  };
  function start(){
    if(active)return;active=true;signature=undefined;
    chrome.runtime.onMessage.addListener(respond);
    window.addEventListener('popstate',schedule);window.addEventListener('hashchange',schedule);
    publish();
  }
  function stop(){
    active=false;observer.disconnect();clearTimeout(timer);timer=null;
    chrome.runtime.onMessage.removeListener(respond);
    window.removeEventListener('popstate',schedule);window.removeEventListener('hashchange',schedule);
  }
  window.addEventListener('pagehide',stop);window.addEventListener('pageshow',start);
  globalThis.TTDContentCleanup=()=>{stop();window.removeEventListener('pagehide',stop);window.removeEventListener('pageshow',start);};
  globalThis.TTDContentProtocol=21;
  start();
})();
