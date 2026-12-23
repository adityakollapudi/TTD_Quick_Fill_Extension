(() => {
  const f=globalThis.TTDRecognition;
  let timer,signature,active=false;
  const scan=()=>f.detect(document,location.href);
  const publish=()=>{
    const next=scan(),key=JSON.stringify(next);
    if(key!==signature){signature=key;chrome.runtime.sendMessage({type:'ttd:changed'}).catch(()=>{});}
  };
  const schedule=()=>{if(active&&!timer)timer=setTimeout(()=>{timer=null;publish();},180);};
  const observer=new MutationObserver(records=>{
    if(records.some(r=>r.type==='attributes'||r.type==='characterData'||r.addedNodes.length||r.removedNodes.length)) schedule();
  });
  const respond=(message,sender,sendResponse)=>{
    if(sender.id===chrome.runtime.id&&message?.type==='ttd:scan')sendResponse(scan());
  };
  function start(){
    if(active)return;active=true;
    observer.observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,
      attributeFilter:['hidden','aria-hidden','aria-disabled','aria-required','aria-label','aria-labelledby','role','name','id','type','disabled','readonly','class','style']});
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

