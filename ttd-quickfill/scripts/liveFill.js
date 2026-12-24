// User-triggered Special Entry Darshan data-entry only. No automatic booking,
// queue, verification, payment, or submission interaction.
(()=>{
 const f=globalThis.TTDRecognition,m=globalThis.TTDMessages;
 const generalKeys=['email','city','state','country','pincode'];
 const pilgrimKeys=['name','age','gender','idProofType','idProofNumber'];
 const identityLabels={name:'Name',age:'Age',gender:'Gender',idProofType:'Photo ID Proof',idProofNumber:'Photo ID Number'};
 let filling=false;
 let pending=null;
 function stage(request,checkOnly=false){
  if(filling||!m.sed(location.href)||window.top!==window||(!checkOnly&&!m.sedFill(request)))return {status:'unavailable'};
  const initial=snapshot(),original=checkOnly?null:plan(initial,request);
  if(!initial||(!checkOnly&&!original))return {status:'changed'};
  pending?.();
  const host=document.createElement('div');host.style.cssText='position:fixed;left:16px;bottom:16px;z-index:2147483647;';
  const root=host.attachShadow({mode:'closed'});
  const card=document.createElement('div');card.style.cssText='font:14px system-ui;background:#fff;color:#31252a;border:1px solid #8c253d;border-radius:12px;padding:16px;width:280px;box-shadow:0 4px 20px #0003';
  const title=document.createElement('strong');title.textContent='TTD QuickFill';
  const message=document.createElement('p');message.textContent=checkOnly?'Check the dropdown menus without selecting any values.':'Select Gender and Photo ID Proof to match the saved pilgrim exactly. A conflicting existing value will pause that entire pilgrim row to prevent mixing identities. Nothing will be submitted.';
  const start=document.createElement('button');start.type='button';start.textContent=checkOnly?'Check menus':'Fill selected details';start.style.cssText='background:#84243a;color:white;border:0;border-radius:6px;padding:10px;cursor:pointer;font:inherit';
  const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Close';cancel.style.cssText='margin-left:8px;background:white;color:#84243a;border:1px solid #84243a;border-radius:6px;padding:9px;cursor:pointer;font:inherit';
  card.append(title,message);
  if(!checkOnly){const summary=document.createElement('p');summary.textContent=request.pilgrims.map((p,i)=>`Row ${i+1}: ${p.age} yrs, ${p.gender}, ${p.idProofType}`).join(' · ');card.append(summary);}
  card.append(start,cancel);root.append(card);document.body.append(host);
  const timer=setTimeout(()=>{if(!start.disabled)close();},45000);
  const close=()=>{clearTimeout(timer);host.remove();request=null;if(pending===close)pending=null;};
  pending=close;cancel.addEventListener('click',e=>{if(e.isTrusted)close();});
  start.addEventListener('click',async e=>{
   if(!e.isTrusted||start.disabled||!document.hasFocus())return;
   start.disabled=true;start.hidden=true;cancel.hidden=true;clearTimeout(timer);
   message.textContent=checkOnly?'Checking menus…':'Filling selected details…';
   try{
    if(checkOnly){const checks=await inspectChoices();message.textContent=checks.length?checks.map(x=>`Row ${x.row} ${x.property==='gender'?'Gender':'Photo ID Proof'}: ${x.code}`).join(' · '):'Dropdown check unavailable.';}
    else {
      const next=snapshot(),{matchesControl}=await import(chrome.runtime.getURL('scripts/fieldValidator.js'));
      const refreshed=reconcileManualChoices(original,next,request,matchesControl);
      if(!refreshed){message.textContent='Form changed or the selected proof does not match the saved profile. Reopen QuickFill and review.';return;}
      const result=await fill(refreshed);
      const conflicts=result.conflictingRows?.map(x=>`Pilgrim ${x.row}: ${x.fields.map(key=>identityLabels[key]).join(', ')} does not match the selected saved profile. No details were entered for this row.`).join(' ');
      message.textContent=`${result.done??0}/${result.total??0} fields match. ${conflicts?`${conflicts} Correct the existing values or choose the matching saved pilgrim, then reopen QuickFill.`:result.status==='complete'?'Review every field, including any validation errors.':result.status==='changed'?'Form changed; review before retrying.':'Select any missing Gender and Photo ID Proof manually, then reopen QuickFill to enter the remaining details.'}`;
    }
   }catch{message.textContent='Unable to complete. Review the form manually.';}
   finally{request=null;cancel.hidden=false;}
  });
  return {status:'prepared'};
 }
 function snapshot(){
  const report=m.report(f.detect(document,location.href));
  if(!m.sed(location.href)||report?.id!=='special'||report.status!=='form'||!report.verifiedRoute)return null;
  const general=f.section(document,['general details']),pilgrim=f.section(document,['pilgrim details','passenger details']);
  if(!general||!pilgrim||general===pilgrim||general.contains(pilgrim)||pilgrim.contains(general))return null;
  return {report,general:f.mapControls(general,f.general,()=>null,true),rows:f.rows(pilgrim,true,true)};
 }
 const pick=(fields,key)=>fields.filter(x=>x.property===key&&x.confidence>=80&&x.element);
 function plan(s,request){
  if(!s||s.rows.length!==request.pilgrims.length||!m.sameReport(s.report,request.mapping))return null;
  const group=(fields,keys,record,row)=>keys.flatMap(property=>{const matches=pick(fields,property);return matches.length===1?[{...matches[0],expected:record[property],row}]:[];});
  const general=group(s.general,generalKeys,request.general,0),rows=s.rows.map((fields,i)=>group(fields,pilgrimKeys,request.pilgrims[i],i+1));
  const all=[...general,...rows.flat()];
  if(!all.length||rows.some(row=>!['name','age','idProofNumber'].every(key=>row.some(x=>x.property===key)))||new Set(all.map(x=>x.element)).size!==all.length)return null;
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
  const refreshed={...request,mapping},candidate=plan(next,refreshed);
  return candidate&&candidate.all.length===original.all.length&&candidate.all.every((x,i)=>x.element===original.all[i].element&&f.visible(x.element))?refreshed:null;
 }
 async function fill(request){
  if(filling)return {status:'busy',done:0,total:0};
  if(!m.sedFill(request)||!m.sed(location.href)||window.top!==window)return {status:'unavailable',done:0,total:0};
  filling=true;
  try{
   const initial=snapshot(),work=plan(initial,request);
   if(!work)return {status:'changed',reason:initial?'field-plan':'snapshot',done:0,total:0};
   const total=generalKeys.length+pilgrimKeys.length*work.rows.length;
   const {populateLive,supportedControl,ttdChoice,populateTtdChoice}=await import(chrome.runtime.getURL('scripts/quickFill.js'));
   const {readControl,matchesControl}=await import(chrome.runtime.getURL('scripts/fieldValidator.js'));
   let stopped=false;
   const unlock=new Set();
   const current=()=>{
    if(document.hidden||!m.sed(location.href)||window.top!==window)return false;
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
    const next=plan(snap,{...request,mapping});
    return !!next&&next.all.length===work.all.length&&next.all.every((field,i)=>field.element===work.all[i].element&&f.visible(field.element));
   };
   const outcomes=new Map();
   const usable=field=>supportedControl(field.element)||!!ttdChoice(field);
   const doField=async field=>{if(!current()){stopped=true;return;}outcomes.set(field,ttdChoice(field)?await populateTtdChoice(field,current,f.visible):supportedControl(field.element)?await populateLive(field,current):'unavailable');if(!current())stopped=true;};
   if(!current())return {status:'changed',done:0,total};
   // Do not mix a stored identity with incompatible existing identity data.
   // Existing values and unverified dropdown options stay untouched.
   const conflicting=fields=>fields.filter(field=>field.element.isConnected&&f.visible(field.element)&&readControl(field.element).trim()&&!matchesControl(field));
   const conflictingRows=[];
   for(const row of work.rows){
    if(stopped)break;
    const conflicts=conflicting(row);
    if(conflicts.length){conflictingRows.push({row:row[0].row,fields:conflicts.map(field=>field.property)});for(const field of row)outcomes.set(field,'manual');continue;}
    for(const field of row){
     if(stopped)break;
     if(field.property==='idProofType'&&usable(field))unlock.add(field.row-1);
     if(field.property==='idProofNumber'){
      const proof=row.find(x=>x.property==='idProofType');
      if(!proof||!usable(proof)||!matchesControl(proof)){outcomes.set(field,'unavailable');continue;}
     }
     await doField(field);
    }
   }
   for(const field of work.general){if(stopped)break;await doField(field);}
   const done=work.all.filter(field=>usable(field)&&matchesControl(field)).length;
   const counts={};for(const [field,outcome] of outcomes){const status=outcome==='completed'&&!matchesControl(field)?'reverted':outcome;counts[status]=(counts[status]||0)+1;}
   return {status:stopped?'changed':done===total?'complete':'partial',done,total,counts,...(conflictingRows.length?{conflictingRows}:{})};
  }catch{return {status:'unavailable',done:0,total:0};}finally{filling=false;}
 }
 // Menu-opening diagnostic: no options selected, no saved values or page text leave the tab.
 async function inspectChoices(){
  const s=snapshot();if(!s)return [];
  const {ttdChoiceCheck,openTtdChoice}=await import(chrome.runtime.getURL('scripts/quickFill.js'));
  const checks=[];
  for(let i=0;i<s.rows.length;i++)for(const property of ['gender','idProofType']){
   const field=pick(s.rows[i],property)[0]||{property};let code=ttdChoiceCheck(field);
   if(code==='ready'){
    const current=()=>{const next=snapshot();return !!next&&m.sameReport(s.report,next.report)&&pick(next.rows[i]||[],property)[0]?.element===field.element;};
    // Check the actual public menu interaction without selecting any option.
    const result=await openTtdChoice(field,current,f.visible);code=result.code;
    if(field.element.ownerDocument.activeElement===field.element)field.element.blur();
   }
   checks.push({row:i+1,property,code});
  }
  return checks;
 }
 globalThis.TTDLiveFill=Object.freeze({fill,inspectChoices,stage});
})();
