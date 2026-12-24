// Shared pure protocol for the service worker, popup and isolated content script.
(()=>{
  const official='https://ttdevasthanams.ap.gov.in';
  const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const exact=(x,keys)=>plain(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
  function origin(url){try{return new URL(url).origin===official;}catch{return false;}}
  function sed(url){try{const u=new URL(url);return u.origin===official&&u.pathname==='/pilgrim-details'&&['from','flow','flowIdentifier'].every(k=>u.searchParams.getAll(k).length===1&&u.searchParams.get(k)==='sed');}catch{return false;}}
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
  const sedGeneral=['email','city','state','country','pincode'];
  const sedPilgrim=['name','age','gender','idProofType','idProofNumber'];
  // Extension messaging / scripting may serialize object keys in a different
  // order. Preserve row order but compare validated metadata by key, not insertion order.
  const canonical=x=>Array.isArray(x)?x.map(canonical):plain(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,canonical(x[k])])):x;
  const sameReport=(a,b)=>{const first=report(a),second=report(b);return !!first&&!!second&&JSON.stringify(canonical(first))===JSON.stringify(canonical(second));};
  const text=x=>typeof x==='string'&&x.trim().length>0&&x.length<=150&&!/[\u0000-\u001f\u007f]/.test(x);
  function sedFill(message){
    if(!exact(message,['type','mapping','general','pilgrims'])||message.type!=='ttd:sed-fill')return false;
    const mapped=report(message.mapping),g=message.general,p=message.pilgrims;
    if(!mapped||mapped.id!=='special'||!mapped.verifiedRoute||mapped.status!=='form'||!Array.isArray(p)||!p.length||p.length>6||p.length!==mapped.rows.length)return false;
    if(mapped.rows.some(row=>row.some(x=>x.reason==='Ambiguous controls')||!['name','age','idProofNumber'].every(key=>row.some(x=>x.property===key&&x.confidence>=80))))return false;
    if(!exact(g,sedGeneral)||!sedGeneral.every(k=>text(g[k])))return false;
    if(!p.every(x=>exact(x,sedPilgrim)&&sedPilgrim.every(k=>k==='age'?Number.isInteger(x.age)&&x.age>=1&&x.age<=120:text(x[k]))&&['Male','Female','Other'].includes(x.gender)&&['Passport','Aadhaar Card'].includes(x.idProofType)))return false;
    return new Set(p.map(x=>x.idProofType+':'+x.idProofNumber.replace(/\s/g,'').toUpperCase())).size===p.length;
  }
  globalThis.TTDMessages=Object.freeze({origin,sed,sedFill,request,popup,content,worker,report,sameReport});
})();
