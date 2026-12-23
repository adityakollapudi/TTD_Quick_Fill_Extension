// Shared pure protocol for the service worker, popup and isolated content script.
(()=>{
  const official='https://ttdevasthanams.ap.gov.in';
  const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const exact=(x,keys)=>plain(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
  function origin(url){try{return new URL(url).origin===official;}catch{return false;}}
  const request=(message,type)=>exact(message,['type'])&&message.type===type;
  const popup=(sender,id,url)=>sender?.id===id&&sender.url===url;
  const content=(sender,id)=>sender?.id===id&&sender.frameId===0&&Number.isInteger(sender.tab?.id)&&origin(sender.url);
  const worker=(sender,id,extensionOrigin)=>sender?.id===id&&!sender.tab&&(sender.url===extensionOrigin+'background/service-worker.js'||(!sender.url&&sender.origin===extensionOrigin.slice(0,-1)));
  const cats={angapradakshinam:'Angapradakshinam',special:'Special Entry Darshan',srivani:'Srivani Trust Darshan',srivari:'Srivari Seva',group:'Group Seva',arjitha:'Arjitha Seva',senior:'Senior Citizen Darshan'};
  const general={mobileNumber:'mobile number',email:'email address',country:'country',state:'state',city:'city',pincode:'pincode',gothram:'gothram'};
  const pilgrim={name:'name',age:'age',gender:'gender',idProofType:'photo id proof',idProofNumber:'photo id number'};
  const selection={ticketCount:'number of tickets',bookingDate:'date',slot:'time slot',seva:'seva'};
  const types=new Set(['select','textarea','combobox','radio','checkbox','input:text','input:tel','input:email','input:number','input:radio','input:checkbox','input:date','input:search','input:time','input:url']);
  function list(value,dictionary){
    if(!Array.isArray(value)||value.length>Object.keys(dictionary).length)return null;
    const out=[],seen=new Set();
    for(const x of value){
      if(!plain(x)||!Object.hasOwn(dictionary,x.property)||seen.has(x.property)||x.label!==dictionary[x.property]||typeof x.available!=='boolean')return null;
      seen.add(x.property);
      if(x.confidence===0){
        if(!exact(x,['property','label','confidence','available','reason'])||x.available||!['Unresolved','Ambiguous controls'].includes(x.reason))return null;
      }else if(!exact(x,['property','label','confidence','available','type','required'])||![82,85,94,96,100].includes(x.confidence)||!types.has(x.type)||typeof x.required!=='boolean')return null;
      out.push({...x});
    }
    return out;
  }
  function report(value){
    if(!plain(value)||value.website!==true)return null;
    if(value.status==='unsupported'){
      return exact(value,['website','category','verifiedRoute','status','general','rows'])&&value.category===null&&value.verifiedRoute===false&&Array.isArray(value.general)&&!value.general.length&&Array.isArray(value.rows)&&!value.rows.length?{website:true,status:'unsupported',category:null,verifiedRoute:false,general:[],rows:[]}:null;
    }
    if(!exact(value,['website','id','category','verifiedRoute','status','general','rows','provisional','selectionSection','selection'])||
       !Object.hasOwn(cats,value.id)||value.category!==cats[value.id]||typeof value.verifiedRoute!=='boolean'||value.provisional!==true||
       !['waiting','partial','form'].includes(value.status)||typeof value.selectionSection!=='boolean'||!Array.isArray(value.rows)||value.rows.length>6)return null;
    const g=list(value.general,general),s=list(value.selection,selection),rows=value.rows.map(r=>list(r,pilgrim));
    if(!g||!s||rows.some(r=>!r))return null;
    return {...value,general:g,rows,selection:s};
  }
  globalThis.TTDMessages=Object.freeze({origin,request,popup,content,worker,report});
})();
