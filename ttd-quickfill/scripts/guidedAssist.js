// Guided modes never write form values, intercept paste, or dispatch form events.
import {addressValue,readField,matchesControl,fieldInvalid} from './fieldValidator.js';
import {supportedControl,radioChoice,ttdChoice} from './quickFill.js';
import {copyValue} from './clipboardManager.js';

const rowKeys=['name','age','gender','idProofType','idProofNumber'];
const generalKeys=['country','state','city','email','pincode'];
const labels={name:'Name',age:'Age',gender:'Gender',idProofType:'Photo ID Proof',idProofNumber:'Photo ID Number',country:'Country',state:'State',city:'City',email:'Email',pincode:'Pincode'};
const privateFields=new Set(['name','email','idProofNumber','city','pincode']);
const actionable=new Set(['ready','choice','mismatch','validation-error','manual']);
export function guidedValue(field){return ['country','state'].includes(field.property)?addressValue(field.property,field.expected,field.country):String(field.expected??'');}
export function guidedEntries(work){
 const entries=(group,keys,row)=>keys.map(property=>({row,property,field:group.find(f=>f.property===property)??null}));
 return [...work.rows.flatMap((group,i)=>entries(group,rowKeys,i+1)),...entries(work.general,generalKeys,0)];
}
export class GuidedSession{
 constructor(work,{mode,guard,visible,clipboard=globalThis.navigator?.clipboard}){
  if(!['quickpaste','typeassist'].includes(mode))throw Error('Unsupported assistance mode');
  this.entries=guidedEntries(work);this.mode=mode;this.guard=guard;this.visible=visible;this.clipboard=clipboard;this.index=0;this.stopped=false;this.skipped=new Set();this.revision=0;
  this.initialConflicts=new Set(this.entries.filter(x=>x.field&&String(readField(x.field)).trim()&&!matchesControl(x.field)));
  this.refresh();this.advance(-1);
 }
 kind(entry){
  const f=entry?.field,e=f?.element;if(!e?.isConnected||!this.visible(e))return 'unavailable';
  if(radioChoice(f,this.visible)||ttdChoice(f)||e.tagName==='SELECT'&&supportedControl(e))return 'choice';
  if(supportedControl(e)&&e.tagName!=='SELECT')return 'text';
  return 'unavailable';
 }
 readable(entry){
  const f=entry?.field,e=f?.element;if(!e?.isConnected||!this.visible(e))return false;
  return this.kind(entry)!=='unavailable'||['INPUT','TEXTAREA','SELECT'].includes(e.tagName)&&!['radio','checkbox','password','hidden'].includes(e.type)&&!e.matches('[role="radio"],[role="checkbox"]');
 }
 verified(entry){return !!entry?.field&&this.readable(entry)&&matchesControl(entry.field)&&!fieldInvalid(entry.field);}
 status(entry){
  const f=entry.field;if(!f)return 'unresolved';
  const dependency=entry.property==='idProofNumber'?'idProofType':entry.property==='state'?'country':null;
  if(dependency&&!this.verified(this.entries.find(x=>x.row===entry.row&&x.property===dependency)))return 'dependency';
  if(this.verified(entry))return 'matched';
  if(entry.row&&this.entries.some(x=>x!==entry&&x.row===entry.row&&x.field&&String(readField(x.field)).trim()&&!matchesControl(x.field)))return 'identity-conflict';
  const populated=String(readField(f)).trim()!=='';
  if(populated&&!matchesControl(f)&&this.initialConflicts.has(entry))return 'existing-conflict';
  if(this.skipped.has(entry))return 'skipped';
  if(this.readable(entry)&&matchesControl(f)&&fieldInvalid(f))return 'validation-error';
  const kind=this.kind(entry);if(kind==='unavailable')return 'manual';
  if(populated&&!matchesControl(f))return 'mismatch';
  return kind==='choice'?'choice':'ready';
 }
 refresh(){
  if(this.stopped)return false;
  try{if(!this.guard()){this.stop();return false;}for(const e of this.entries)e.status=this.status(e);return true;}catch{this.stop();return false;}
 }
 get current(){return this.entries[this.index]??null;}
 get done(){return this.entries.filter(e=>e.status==='matched').length;}
 get total(){return this.entries.length;}
 advance(from=this.index){
  const indexes=this.entries.map((_,i)=>i),ordered=[...indexes.filter(i=>i>from),...indexes.filter(i=>i<=from)];
  const next=ordered.find(i=>actionable.has(this.entries[i].status));
  if(next!==undefined)this.index=next;
  else this.index=-1;
  this.revision++;
 }
 navigate(delta){if(!this.refresh())return false;this.index=Math.max(0,Math.min(this.entries.length-1,this.index+delta));this.skipped.delete(this.current);this.revision++;return this.refresh();}
 skip(){if(!this.refresh()||!this.current)return false;this.skipped.add(this.current);this.refresh();this.advance();return true;}
 check(){if(!this.refresh())return false;if(this.current?.status==='matched'||!this.current)this.advance();return true;}
 setMode(mode){if(!['quickpaste','typeassist'].includes(mode)||!this.refresh())return false;this.mode=mode;this.revision++;return true;}
 canShow(){return !!this.current?.field&&actionable.has(this.current.status)&&this.kind(this.current)!=='unavailable';}
 canCopy(){return this.mode==='quickpaste'&&this.current?.status==='ready'&&this.kind(this.current)==='text'&&!String(readField(this.current.field)).trim();}
 display(reveal=false){const item=this.current;if(!this.canShow())return '';return privateFields.has(item.property)&&!reveal?'••••••••':guidedValue(item.field);}
 async copy(){
  if(!this.refresh()||!this.canCopy())return 'blocked';
  const revision=this.revision;
  const ok=await copyValue(guidedValue(this.current.field),this.clipboard);
  if(!this.refresh()||revision!==this.revision||!this.canCopy())return ok?'changed-after-copy':'blocked';
  return ok?'copied':'clipboard-unavailable';
 }
 stop(){this.stopped=true;this.revision++;this.entries=[];this.skipped.clear();this.initialConflicts.clear();this.guard=()=>false;this.clipboard=null;}
}

// All data-bearing elements live inside the caller's closed shadow root. The
// page gets no values except those the user chooses to enter in its controls.
export function mountGuided({root,card,host,work,mode,guard,visible,close}){
 const doc=card.ownerDocument,win=doc.defaultView;
 const session=new GuidedSession(work,{mode,guard,visible});
 const make=(tag,text,style='')=>{const e=doc.createElement(tag);if(text)e.textContent=text;if(style)e.style.cssText=style;return e;};
 const btn=(text,handler)=>{const b=make('button',text,'font:inherit;padding:7px 10px;border:1px solid #c9a7ae;border-radius:7px;background:#fff;color:#682134;cursor:pointer;');b.type='button';b.addEventListener('click',e=>{if(e.isTrusted&&!session.stopped){touch();handler();}});return b;};
 card.style.cssText+=';width:min(330px,calc(100vw - 64px));max-height:75vh;overflow:auto;';
 card.replaceChildren();const title=make('strong','TTD QuickFill','font-size:16px;');
 const progress=make('p','','font-weight:600;margin:12px 0 5px;');progress.setAttribute('role','status');
 const bar=make('progress');bar.max=session.total||1;bar.style.cssText='width:100%;accent-color:#84243a;';bar.setAttribute('aria-label','Verified field progress');
 const heading=make('h3','','font-size:15px;margin:12px 0 6px;');
 const value=make('p','','border:1px solid #e1d1d5;border-radius:8px;padding:10px;background:#faf7f8;overflow-wrap:anywhere;user-select:text;');
 const manualCopy=make('input','','box-sizing:border-box;width:100%;padding:8px;border:1px solid #c9a7ae;border-radius:7px;font:inherit;');manualCopy.type='text';manualCopy.readOnly=true;manualCopy.autocomplete='off';manualCopy.setAttribute('aria-label','Manually copy the current saved value');manualCopy.hidden=true;
 const note=make('p','','font-size:13px;color:#553c44;');note.setAttribute('role','status');
 const message=make('p','','font-size:13px;color:#682134;');message.setAttribute('aria-live','polite');
 const row=()=>make('div','','display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;');
 let revealed=false,revealTimer,eventTimer,idleTimer,watchTimer,disposed=false,copying=false,lastRevision=-1;
 const hide=()=>{revealed=false;clearTimeout(revealTimer);manualCopy.value='';manualCopy.hidden=true;};
 const turn=fn=>{hide();message.textContent='';fn();render();};
 const focus=()=>{
  if(!session.refresh()||!session.canShow())return false;
  const e=session.current.field.element;if(!e.isConnected||!visible(e))return false;
  e.scrollIntoView?.({block:'center',inline:'nearest'});e.focus?.({preventScroll:true});position();return doc.activeElement===e;
 };
 const reveal=btn('Show value',()=>{if(!session.refresh()||!session.canShow())return render();revealed=!revealed;clearTimeout(revealTimer);if(revealed)revealTimer=setTimeout(()=>{hide();render();},12000);render();});
 const copy=btn('Copy and focus (Ctrl+V)',async()=>{
  if(copying)return;copying=true;render();const result=await session.copy();copying=false;
  if(disposed)return;
  if(result==='copied'){hide();message.textContent=focus()?'Copied. Press Ctrl+V now in the highlighted field.':'Copied. Click the highlighted field, then press Ctrl+V.';}
  else if(result==='clipboard-unavailable'&&session.canCopy()){
   // Explicit copy was requested, but the browser denied clipboard writing.
   // Offer native manual copy inside the closed shadow root, never read the clipboard.
   hide();manualCopy.value=guidedValue(session.current.field);manualCopy.hidden=false;manualCopy.focus();manualCopy.select();
   revealTimer=setTimeout(()=>{hide();render();},12000);
   message.textContent='Clipboard access unavailable. Press Ctrl+C on the selected value, click Focus field, then press Ctrl+V if allowed. Or use Type Assist.';
  }
  else if(result==='clipboard-unavailable')message.textContent='Clipboard unavailable. Switch to Type Assist and type the value.';
  else if(result==='changed-after-copy')message.textContent='The field changed after copying. Do not paste; the clipboard may still contain the copied value.';
  else message.textContent='Copy unavailable for this field. Review the form.';
  render();
 });
 const focusBtn=btn('Focus field',()=>{if(!focus())message.textContent='Field unavailable. Review the form.';else if(!manualCopy.hidden){hide();message.textContent='Press Ctrl+V in the highlighted field if you copied the value.';}render();});
 const check=btn('Check / next',()=>turn(()=>session.check()));
 const prev=btn('Previous',()=>turn(()=>session.navigate(-1))),next=btn('Next',()=>turn(()=>session.navigate(1))),skip=btn('Skip',()=>turn(()=>session.skip()));
 const toggle=btn('Switch to Type Assist',()=>turn(()=>session.setMode(session.mode==='quickpaste'?'typeassist':'quickpaste')));
 const stop=btn('Stop',()=>close());
 const actions=row();actions.append(reveal,copy,focusBtn,check);const nav=row();nav.append(prev,next,skip,toggle,stop);
 card.append(title,progress,bar,heading,value,note,message,manualCopy,actions,nav,make('p','System clipboard contents may persist or sync outside the extension. Nothing is submitted.','font-size:12px;color:#69616a;'));
 const target=make('div','','position:fixed;pointer-events:none;border:3px solid #b25331;border-radius:5px;box-shadow:0 0 0 3px #fbc8a1;box-sizing:border-box;display:none;');root.append(target);
 function position(){
  const e=session.canShow()?session.current.field.element:null;if(!e?.isConnected||!visible(e)){target.style.display='none';return;}
  const rects=(session.current.field.elements??[e]).map(x=>x.getBoundingClientRect());
  const left=Math.min(...rects.map(r=>r.left)),top=Math.min(...rects.map(r=>r.top)),right=Math.max(...rects.map(r=>r.right)),bottom=Math.max(...rects.map(r=>r.bottom));
  const r={left,top,right,bottom,width:right-left,height:bottom-top};if(r.bottom<0||r.top>win.innerHeight||r.right<0||r.left>win.innerWidth){target.style.display='none';return;}
  Object.assign(target.style,{display:'block',left:(r.left-3)+'px',top:(r.top-3)+'px',width:(r.width+6)+'px',height:(r.height+6)+'px'});
 }
 const descriptions={ready:'Quick Paste copies a value; it does not enter it automatically. Click Copy and focus, then press Ctrl+V.',choice:'Select the matching option manually; clipboard entry is not used for this control.',mismatch:'The current value does not match. Review and correct it manually.',matched:'Value matches. Move to the next field.',dependency:'Complete the matching country or photo ID proof first.',manual:'This control cannot be guided reliably. Complete it manually.',unresolved:'No reliable mapping. Complete this field manually.',skipped:'Skipped. Use Previous or Next to revisit.', 'validation-error':'The value matches but the browser reports an error. Review the page validation.', 'identity-conflict':'Another value in this pilgrim row conflicts. Review the selected profile before continuing.', 'existing-conflict':'An existing value conflicts. It will not be overwritten; review the profile manually.'};
 function render(){
  if(disposed)return;
  if(!host.isConnected||!session.refresh()){value.textContent='';close();return;}
  if(lastRevision!==session.revision){hide();lastRevision=session.revision;}
  if(!session.canCopy()){manualCopy.value='';manualCopy.hidden=true;}
  const item=session.current;title.textContent=session.mode==='quickpaste'?'TTD Quick Paste':'TTD Type Assist';
  progress.textContent=`${session.done}/${session.total} fields verified`;bar.value=session.done;
  heading.textContent=item?`${item.row?'Pilgrim '+item.row:'General Details'} · ${labels[item.property]}`:session.done===session.total?'All fields match':'Review remaining fields manually';
  value.textContent=session.display(revealed);value.hidden=!session.canShow();
  note.textContent=item?(item.status==='ready'&&session.mode==='typeassist'?'Type the saved value in the highlighted field.':descriptions[item.status]??'Review this field.')+(session.mode==='quickpaste'&&item.status==='choice'?' Type Assist is recommended for choices.':''):session.done===session.total?'Review every field and continue on the official page yourself.':'Some fields remain unresolved, skipped, dependent or conflicting. Use Next to inspect them or finish manually.';
  reveal.hidden=!session.canShow()||!privateFields.has(item?.property);reveal.textContent=revealed?'Hide value':'Show value';
  copy.hidden=session.mode!=='quickpaste';copy.disabled=copying||!session.canCopy();focusBtn.disabled=!session.canShow();check.disabled=!item;skip.disabled=!item;
  prev.disabled=session.index===0;next.disabled=session.index===session.total-1;
  toggle.textContent=session.mode==='quickpaste'?'Switch to Type Assist':'Switch to Quick Paste';position();
 }
 function touch(){clearTimeout(idleTimer);idleTimer=setTimeout(close,5*60*1000);}
 function entryEvent(e){
  if(!e.isTrusted||!session.entries.some(x=>x.field&&(x.field.elements??[x.field.element]).includes(e.target)))return;
  touch();clearTimeout(eventTimer);const revision=session.revision;
  eventTimer=setTimeout(()=>{
   if(disposed)return;
   // A native paste emits input before change/blur. Advance after the field
   // matches and passes validation, without intercepting the paste or copying again.
   if(revision===session.revision&&session.current?.field&&(session.current.field.elements??[session.current.field.element]).includes(e.target)){
    const before=session.revision;session.check();
    if(session.revision!==before)message.textContent='Field verified. Continue with the next field.';
   }
   render();
  },180);
 }
 const hidden=()=>{if(doc.hidden)close();};
 for(const event of ['input','change','focusout'])doc.addEventListener(event,entryEvent,true);
 doc.addEventListener('visibilitychange',hidden);win.addEventListener('scroll',position,true);win.addEventListener('resize',position);
 watchTimer=setInterval(render,1000);touch();render();
 return ()=>{if(disposed)return;disposed=true;hide();clearTimeout(eventTimer);clearTimeout(idleTimer);clearInterval(watchTimer);session.stop();value.textContent='';manualCopy.value='';manualCopy.hidden=true;target.remove();for(const event of ['input','change','focusout'])doc.removeEventListener(event,entryEvent,true);doc.removeEventListener('visibilitychange',hidden);win.removeEventListener('scroll',position,true);win.removeEventListener('resize',position);};
}
