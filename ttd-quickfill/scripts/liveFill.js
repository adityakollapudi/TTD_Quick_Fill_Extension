// User-triggered data-entry on supported details routes only. No automatic booking,
// queue, verification, payment, or submission interaction.
(()=>{
 try{globalThis.TTDLiveFillCleanup?.();}catch{}
 const f=globalThis.TTDRecognition,m=globalThis.TTDMessages;
 const generalKeys=['email','city','state','country','pincode'];
 const pilgrimKeys=['name','age','gender','idProofType','idProofNumber'];
 const identityLabels={name:'Name',age:'Age',gender:'Gender',idProofType:'Photo ID Proof',idProofNumber:'Photo ID Number'};
 let filling=false;
 let pending=null;
 function stage(request,checkOnly=false){
  const guided=!checkOnly&&m.sedAssist(request),mode=request?.type==='ttd:sed-quickpaste'?'quickpaste':'typeassist';
  if(filling||!m.liveRoute(location.href)||(!checkOnly&&m.liveCategory(location.href)!==request?.mapping?.id)||window.top!==window||(!checkOnly&&!guided&&!m.sedFill(request)))return {status:'unavailable'};
  const initial=snapshot();
  if(!checkOnly&&initial&&m.sameFormStructure(initial.report,request.mapping))request={...request,mapping:initial.report};
  const original=checkOnly?null:plan(initial,request);
  if(!initial)return {status:'changed',reason:'snapshot'};
  if(!checkOnly&&!original)return {status:'changed',reason:!m.sameReport(initial.report,request.mapping)?'stage-mapping':initial.rows.length!==request.pilgrims.length?'stage-row-count':'stage-controls'};
  pending?.();
  const host=document.createElement('div');host.style.cssText='position:fixed;left:16px;bottom:16px;z-index:2147483647;';
  const root=host.attachShadow({mode:'closed'});
  const card=document.createElement('div');card.style.cssText='font:14px system-ui;background:#fff;color:#31252a;border:1px solid #8c253d;border-radius:12px;padding:16px;width:280px;box-shadow:0 4px 20px #0003';
  const title=document.createElement('strong');title.textContent='TTD QuickFill';
  const message=document.createElement('p');message.textContent=checkOnly?'Check the recognized choice controls without selecting any values.':guided?'Guide the selected profiles one field at a time. Quick Paste copies a value for you to paste with Ctrl+V; Type Assist guides manual entry. Use QuickFill for automatic supported field entry. Existing conflicting values stop guidance for that row. Nothing will be submitted.':'QuickFill enters supported blank fields. Select any unsupported Gender or Photo ID Proof manually to match the saved pilgrim. Conflicting existing values stop that row. Nothing will be submitted.';
  const start=document.createElement('button');start.type='button';start.textContent=checkOnly?'Check menus':guided?'Start '+(mode==='quickpaste'?'Quick Paste':'Type Assist'):'Fill selected details';start.style.cssText='background:#84243a;color:white;border:0;border-radius:6px;padding:10px;cursor:pointer;font:inherit';
  const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Close';cancel.style.cssText='margin-left:8px;background:white;color:#84243a;border:1px solid #84243a;border-radius:6px;padding:9px;cursor:pointer;font:inherit';
  let running=false,cancelled=false,guidedCleanup=null;
  card.append(title,message);
  if(!checkOnly){const summary=document.createElement('p');summary.textContent=request.pilgrims.map((p,i)=>`Row ${i+1}: ${p.age} yrs, ${p.gender}, ${p.idProofType}`).join(' · ');card.append(summary);}
  card.append(start,cancel);root.append(card);document.body.append(host);
  const timer=setTimeout(()=>{if(!start.disabled)close();},45000);
  const hidden=()=>{if(document.hidden)close();};
  const close=()=>{cancelled=true;clearTimeout(timer);guidedCleanup?.();guidedCleanup=null;host.remove();request=null;window.removeEventListener('pagehide',close);document.removeEventListener('visibilitychange',hidden);if(pending===close)pending=null;};
  if(guided)document.addEventListener('visibilitychange',hidden);
  window.addEventListener('pagehide',close,{once:true});
  pending=close;cancel.addEventListener('click',e=>{if(!e.isTrusted)return;if(running){cancelled=true;cancel.disabled=true;message.textContent='Stopping after the current field. Existing entries will remain.';}else close();});
  start.addEventListener('click',async e=>{
   if(!e.isTrusted||start.disabled||!document.hasFocus())return;
   start.disabled=true;start.hidden=true;running=true;cancel.textContent='Stop';clearTimeout(timer);
   message.textContent=checkOnly?'Checking menus…':'Filling selected details…';
   try{
    if(checkOnly){const checks=await inspectChoices(()=>cancelled);message.textContent=checks.length?checks.map(x=>`Row ${x.row} ${x.property==='gender'?'Gender':'Photo ID Proof'}: ${x.code}`).join(' · '):'Dropdown check unavailable.';}
    else {
      const next=snapshot(),{matchesControl}=await import(chrome.runtime.getURL('scripts/fieldValidator.js'));
      const refreshed=reconcileStructure(original,next,request)||(!guided?reconcileManualChoices(original,next,request,matchesControl):null);
      if(!refreshed){message.textContent='Form changed or the selected proof does not match the saved profile. Reopen QuickFill and review.';return;}
      if(guided){
       const {mountGuided}=await import(chrome.runtime.getURL('scripts/guidedAssist.js'));
       const guard=()=>!cancelled&&!document.hidden&&window.top===window&&m.liveCategory(location.href)===refreshed.mapping.id&&!!reconcileStructure(original,snapshot(),refreshed);
       if(!guard()){close();return;}
       guidedCleanup=mountGuided({root,card,host,work:original,mode,guard,visible:f.visible,close});
       if(cancelled){guidedCleanup?.();guidedCleanup=null;}
       return;
      }
      const result=await fill(refreshed,{isCancelled:()=>cancelled,onProgress:(n,total)=>{if(!cancelled)message.textContent=`Checking field ${n} of ${total}…`;}});
      const conflicts=result.conflictingRows?.map(x=>`Pilgrim ${x.row}: ${x.fields.map(key=>identityLabels[key]).join(', ')} does not match the selected saved profile. Remaining fields were stopped for this row.`).join(' ');
      message.textContent=`${result.done??0}/${result.total??0} fields match and have no detected validation error. ${result.status==='cancelled'?'Stopped. Reopen QuickFill to review and resume remaining fields.':conflicts?`${conflicts} Correct the existing values or choose the matching saved pilgrim, then reopen QuickFill.`:result.status==='complete'?'Review every field before continuing manually.':result.status==='changed'?'Form changed; review before retrying.':'Review the remaining fields manually, then reopen QuickFill if needed.'}`;
      if(result.fields?.length){
       const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='Field results';details.append(summary);
       const list=document.createElement('ul');list.style.cssText='padding-left:18px;max-height:210px;overflow:auto;';
       for(const item of result.fields){const li=document.createElement('li');li.textContent=`${item.row?'Pilgrim '+item.row:'General'} · ${identityLabels[item.property]??item.property}: ${item.status.replaceAll('-',' ')}`;list.append(li);}
       details.append(list);card.insertBefore(details,cancel);
      }
    }
   }catch{message.textContent='Unable to complete. Review the form manually.';}
   finally{request=null;running=false;cancel.disabled=false;cancel.textContent='Close';}
  });
  return {status:'prepared'};
 }
 function snapshot(){
  const report=m.report(f.detect(document,location.href));
  if(!m.liveRoute(location.href)||report?.id!==m.liveCategory(location.href)||report.status!=='form'||!report.verifiedRoute)return null;
  const shared=report.id==='arjitha';
  const general=f.section(document,['general details'],shared),pilgrim=f.section(document,['pilgrim details','passenger details'],shared);
  if(!general||!pilgrim||general===pilgrim||general.contains(pilgrim)||pilgrim.contains(general))return null;
  return {report,general:f.mapControls(general,f.general,()=>null,true),rows:f.rows(pilgrim,true,true)};
 }
 const pick=(fields,key)=>fields.filter(x=>x.property===key&&x.confidence>=80&&x.element);
 function plan(s,request){
  if(!s||s.rows.length!==request.pilgrims.length||!m.sameReport(s.report,request.mapping))return null;
  const group=(fields,keys,record,row)=>keys.flatMap(property=>{const matches=pick(fields,property);return matches.length===1?[{...matches[0],expected:record[property],row,...(!row?{country:record.country}:{})}]:[];});
  const general=group(s.general,generalKeys,request.general,0),rows=s.rows.map((fields,i)=>group(fields,pilgrimKeys,request.pilgrims[i],i+1));
  const all=[...general,...rows.flat()];
  const controls=all.flatMap(x=>x.elements??[x.element]);
  if(!all.length||rows.some(row=>!['name','age','idProofNumber'].every(key=>row.some(x=>x.property===key)))||new Set(controls).size!==controls.length)return null;
  return {general,rows,all};
 }
 // A manual proof selection may enable the ID input, but must not change row
 // identities, the route, any other mapping metadata, or any control reference.
 function reconcileManualChoices(original,next,request,matchesControl){
  if(!original||!next||!request)return null;
  const mapping=structuredClone(request.mapping);
  for(let i=0;i<original.rows.length;i++){
   const proof=original.rows[i].find(x=>x.property==='idProofType');
   const before=mapping.rows[i]?.find(x=>x.property==='idProofNumber');
   const after=next.report.rows[i]?.find(x=>x.property==='idProofNumber');
   if(proof&&matchesControl(proof)&&before?.confidence>=80&&before.available===false&&after?.available===true)before.available=true;
  }
  const country=original.general.find(x=>x.property==='country'),before=mapping.general.find(x=>x.property==='state'),after=next.report.general.find(x=>x.property==='state');
  if(country&&matchesControl(country)&&before?.confidence>=80&&before.available===false&&after?.available===true)before.available=true;
  const refreshed={...request,mapping},candidate=plan(next,refreshed);
  return candidate&&sameControls(candidate,original)?refreshed:null;
 }
 function reconcileStructure(original,next,request){
  if(!original||!next||!request||!m.sameFormStructure(request.mapping,next.report))return null;
  const refreshed={...request,mapping:next.report},candidate=plan(next,refreshed);
  return candidate&&sameControls(candidate,original)?refreshed:null;
 }
 function sameControls(a,b){return a.all.length===b.all.length&&a.all.every((x,i)=>{
  const previous=b.all[i],now=x.elements??[x.element],before=previous.elements??[previous.element];
  return x.element===previous.element&&now.length===before.length&&now.every((e,j)=>e===before[j]&&f.visible(e));
 });}
 async function fill(request,{isCancelled=()=>false,onProgress=()=>{}}={}){
  if(filling)return {status:'busy',done:0,total:0};
  if(!m.sedFill(request)||m.liveCategory(location.href)!==request.mapping.id||window.top!==window)return {status:'unavailable',done:0,total:0};
  filling=true;
  try{
   const initial=snapshot();
   if(initial&&m.sameFormStructure(initial.report,request.mapping))request={...request,mapping:initial.report};
   const work=plan(initial,request);
   if(!work)return {status:'changed',reason:initial?'field-plan':'snapshot',done:0,total:0};
   const total=generalKeys.length+pilgrimKeys.length*work.rows.length;
   const {populateLive,supportedControl,ttdChoice,populateTtdChoice,radioChoice,populateRadio}=await import(chrome.runtime.getURL('scripts/quickFill.js'));
   const {readField,matchesControl,fieldInvalid}=await import(chrome.runtime.getURL('scripts/fieldValidator.js'));
   let stopped=false;
   const unlock=new Set();
   let unlockState=false;
   const current=(checkCancel=true)=>{
    if(checkCancel&&isCancelled()||document.hidden||!m.liveRoute(location.href)||window.top!==window)return false;
    const snap=snapshot();if(!snap)return false;
    // The precise, documented dependency: selecting Photo ID Proof may enable
    // that same row's ID number. All other mapping changes still stop entry.
    const mapping=structuredClone(request.mapping);
    for(const i of unlock){
      const proof=work.rows[i]?.find(x=>x.property==='idProofType');
      const before=mapping.rows[i]?.find(x=>x.property==='idProofNumber');
      const after=snap.report.rows[i]?.find(x=>x.property==='idProofNumber');
      if(proof&&matchesControl(proof)&&before?.confidence>=80&&before.available===false&&after?.available===true)before.available=true;
    }
    if(unlockState){
      const country=work.general.find(x=>x.property==='country'),before=mapping.general.find(x=>x.property==='state'),after=snap.report.general.find(x=>x.property==='state');
      if(country&&matchesControl(country)&&!fieldInvalid(country)&&before?.confidence>=80&&before.available===false&&after?.available===true)before.available=true;
    }
    // Availability alone can change on a recognized row after focus or
    // dependent choices. Only accept the same actual controls; individual
    // write helpers still reject disabled, readonly and conflicting values.
    const next=plan(snap,{...request,mapping:m.sameFormStructure(request.mapping,snap.report)?snap.report:mapping});
    return !!next&&sameControls(next,work);
   };
   const outcomes=new Map();
   const usable=field=>!!radioChoice(field,f.visible)||supportedControl(field.element)||!!ttdChoice(field);
   const readable=field=>usable(field)||field.element?.isConnected&&['INPUT','SELECT','TEXTAREA'].includes(field.element.tagName)&&!['radio','checkbox','password','hidden'].includes(field.element.type)&&!field.element.matches('[role="checkbox"],[role="radio"]');
   const verified=field=>outcomes.get(field)!=='rejected'&&readable(field)&&matchesControl(field)&&!fieldInvalid(field);
   let progress=0;
   const doField=async field=>{
    if(!current()){stopped=true;return;}
    onProgress(++progress,total);
    const before=matchesControl(field),outcome=radioChoice(field,f.visible)?await populateRadio(field,current,f.visible):ttdChoice(field)?await populateTtdChoice(field,current,f.visible):supportedControl(field.element)?await populateLive(field,current):'unavailable';
    outcomes.set(field,outcome==='completed'?(before?'matched':'filled'):outcome);
    if(!current())stopped=true;
   };
   if(!current())return {status:isCancelled()?'cancelled':'changed',done:0,total};
   // Do not mix a stored identity with incompatible existing identity data.
   // Existing values and unverified dropdown options stay untouched.
   const conflicting=fields=>fields.filter(field=>field.element.isConnected&&f.visible(field.element)&&String(readField(field)).trim()&&!matchesControl(field));
   const conflictingRows=[];
   for(const row of work.rows){
    if(stopped)break;
    for(const field of row){
     if(stopped)break;
     const conflicts=conflicting(row);
     const reverted=row.filter(x=>['matched','filled'].includes(outcomes.get(x))&&!matchesControl(x));
     if(conflicts.length||reverted.length){
       const keys=[...new Set([...conflicts,...reverted].map(x=>x.property))];conflictingRows.push({row:row[0].row,fields:keys});
       for(const x of row)if(!outcomes.has(x))outcomes.set(x,'identity-conflict');break;
     }
     if(field.property==='idProofType'&&usable(field))unlock.add(field.row-1);
     if(field.property==='idProofNumber'){
      const proof=row.find(x=>x.property==='idProofType');
      if(!proof||!usable(proof)||!verified(proof)){outcomes.set(field,'dependency');continue;}
     }
     await doField(field);
    }
   }
   // Country before State; only the original state's disabled-to-enabled
   // transition is permitted. Replaced controls or other mapping changes stop.
   for(const property of ['country','state','city','email','pincode']){
     if(stopped)break;const field=work.general.find(x=>x.property===property);if(!field)continue;
     if(property==='country'&&usable(field))unlockState=true;
     if(property==='state'){
       const country=work.general.find(x=>x.property==='country');
       if(!country||!verified(country)){outcomes.set(field,'dependency');continue;}
     }
     await doField(field);
   }
   const stable=current(false),fields=[];
   const summarize=(group,keys,row)=>keys.forEach(property=>{
     const field=group.find(x=>x.property===property),outcome=outcomes.get(field);
     let status;
     if(!field)status='unresolved';
     else if(!stable)status='changed';
     else if(verified(field))status=outcome==='filled'?'filled':'matched';
     else if(readable(field)&&matchesControl(field)&&fieldInvalid(field))status='validation-error';
     else if(outcome==='rejected')status='rejected';
     else if(['filled','matched'].includes(outcome))status='reverted';
     else if(outcome==='manual')status=String(readField(field)).trim()?'preserved':'manual';
     else if(outcome)status=outcome;
     else status=isCancelled()?'cancelled':'not-attempted';
     fields.push({row,property,status});
   });
   work.rows.forEach((row,i)=>summarize(row,pilgrimKeys,i+1));summarize(work.general,generalKeys,0);
   const counts={};for(const {status} of fields)counts[status]=(counts[status]||0)+1;
   const done=(counts.filled||0)+(counts.matched||0);
   return {status:isCancelled()?'cancelled':stopped||!stable?'changed':done===total?'complete':'partial',done,total,counts,fields,...(conflictingRows.length?{conflictingRows}:{})};
  }catch{return {status:'unavailable',done:0,total:0};}finally{filling=false;}
 }
 // Menu-opening diagnostic: no options selected, no saved values or page text leave the tab.
 async function inspectChoices(isCancelled=()=>false){
  const s=snapshot();if(!s)return [];
  const {ttdChoiceCheck,openTtdChoice,radioChoice,supportedControl}=await import(chrome.runtime.getURL('scripts/quickFill.js'));
  const checks=[];
  for(let i=0;i<s.rows.length;i++)for(const property of ['gender','idProofType']){
    if(isCancelled())return checks;
    const field=pick(s.rows[i],property)[0]||{property};let code=radioChoice(field,f.visible)?'native-radio-recognized':field.element?.tagName==='SELECT'&&supportedControl(field.element)?'native-select-recognized':ttdChoiceCheck(field);
   if(code==='ready'){
    const current=()=>{if(isCancelled())return false;const next=snapshot();return !!next&&m.sameReport(s.report,next.report)&&pick(next.rows[i]||[],property)[0]?.element===field.element;};
    // Check the actual public menu interaction without selecting any option.
    const result=await openTtdChoice(field,current,f.visible);code=result.code;
    if(field.element.ownerDocument.activeElement===field.element)field.element.blur();
   }
   checks.push({row:i+1,property,code});
  }
  return checks;
 }
 globalThis.TTDLiveFill=Object.freeze({fill,inspectChoices,stage,reconcileStructure});
 globalThis.TTDLiveFillCleanup=()=>{pending?.();};
})();
