(()=>{
  const f=globalThis.TTDRecognition,m=globalThis.TTDMessages;
  let timer,signature,active=false;
  const scan=()=>f.detect(document,location.href);
  const options={subtree:true,childList:true,characterData:true,attributes:true,
    attributeFilter:['hidden','aria-hidden','aria-disabled','aria-required','aria-label','aria-labelledby','required','role','name','id','type','disabled','readonly','class','style']};
  function scope(){
    observer.disconnect();
    if(!active)return;
    const general=f.section(document,['general details']),pilgrim=f.section(document,['pilgrim details','passenger details']);
    const sections=[general,pilgrim,f.section(document,['seva details'])].filter(Boolean);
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
    const next=scan(),key=JSON.stringify(next);
    scope();
    if(key!==signature){signature=key;chrome.runtime.sendMessage({type:'ttd:changed'}).catch(()=>{});}
  }
  const schedule=()=>{if(active&&!timer)timer=setTimeout(()=>{timer=null;publish();},250);};
  const observer=new MutationObserver(schedule);
  const respond=(message,sender,sendResponse)=>{
    if(active&&m.request(message,'ttd:scan')&&m.worker(sender,chrome.runtime.id,chrome.runtime.getURL(''))){
      sendResponse(scan());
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
  window.addEventListener('pagehide',stop);window.addEventListener('pageshow',start);start();
})();
