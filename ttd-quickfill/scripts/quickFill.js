import {matchesControl, readControl, valueMatches, fieldValueMatches, addressValue, radioLabel, readField, fieldInvalid} from './fieldValidator.js';
export function supportedControl(element){
  return element?.isConnected && !element.matches(':disabled,[readonly],[aria-disabled="true"]') &&
    (element.tagName==='SELECT'||!element.matches('[role="combobox"],[role="radio"],[role="checkbox"]')) &&
    (element.tagName==='SELECT'||element.tagName==='TEXTAREA'||(element.tagName==='INPUT'&&['text','tel','email','number'].includes(element.type)));
}
export async function populate(field,stillCurrent,settle=()=>new Promise(resolve=>setTimeout(resolve,180))){
  const element=field.element;
  if(!stillCurrent()||!supportedControl(element))return 'unavailable';
  if(matchesControl(field))return 'completed';
  if(readControl(element).trim())return 'manual';
  let value=['state','country'].includes(field.property)?addressValue(field.property,field.expected,field.country):String(field.expected);
  if(element.tagName==='SELECT'){
    const options=[...element.options].filter(option=>!option.disabled&&!option.closest('optgroup[disabled]')&&fieldValueMatches(field,option.label));
    if(options.length!==1)return 'manual';
    value=options[0].value;
  }
  // Respect normal DOM controls. No simulated keys, hidden fields or submit actions.
  const view=element.ownerDocument.defaultView;
  const proto=element.tagName==='SELECT'?view.HTMLSelectElement.prototype:element.tagName==='TEXTAREA'?view.HTMLTextAreaElement.prototype:view.HTMLInputElement.prototype;
  const setter=Object.getOwnPropertyDescriptor(proto,'value')?.set;
  if(!setter||!stillCurrent())return 'unavailable';
  setter.call(element,value);
  element.dispatchEvent(new view.Event('input',{bubbles:true}));
  if(!stillCurrent())return 'unavailable';
  element.dispatchEvent(new view.Event('change',{bubbles:true}));
  await settle();
  if(!stillCurrent())return 'unavailable';
  return matchesControl(field)?'completed':'rejected';
}

// On the live site, use the browser's ordinary text-editing path so controlled
// inputs receive the same editing events as normal typing, without replacing
// application state, simulating key presses, or retrying a rejected value.
// The caller has already verified the exact field and the user selected QuickFill.
export async function populateLive(field,stillCurrent,settle=()=>new Promise(resolve=>setTimeout(resolve,180))){
  const element=field.element;
  if(!stillCurrent()||!supportedControl(element))return 'unavailable';
  // A normal focus/blur cycle lets the site's validation re-check a matching
  // value without overwriting it or changing the site's validation rules.
  if(matchesControl(field)){
    if(typeof element.focus==='function'&&typeof element.blur==='function'){
      element.focus({preventScroll:true});
      await settle();
      if(!stillCurrent())return 'unavailable';
      if(element.ownerDocument.activeElement===element)element.blur();
      await settle();
    }
    return stillCurrent()&&matchesControl(field)?'completed':'rejected';
  }
  if(readControl(element).trim())return 'manual';
  const doc=element.ownerDocument;
  if(element.tagName==='SELECT'||typeof doc.execCommand!=='function'||typeof element.focus!=='function')return populate(field,stillCurrent,settle);
  // Never insert into another focused control or a control that changed on focus.
  element.focus({preventScroll:true});
  await settle();
  if(!stillCurrent()||!supportedControl(element)||doc.activeElement!==element)return 'unavailable';
  if(matchesControl(field))return 'completed';
  if(readControl(element)!=='')return 'manual';
  const expected=['state','country'].includes(field.property)?addressValue(field.property,field.expected,field.country):String(field.expected);
  const accepted=doc.execCommand('insertText',false,expected);
  await settle();
  if(!stillCurrent())return 'unavailable';
  if(doc.activeElement===element&&typeof element.blur==='function')element.blur();
  await settle();
  if(!stillCurrent())return 'unavailable';
  // Rejection is respected; do not force or retry with a second input mechanism.
  if(!accepted||!matchesControl(field))return 'rejected';
  return 'completed';
}

// The live SED portal uses readonly floating inputs with a sibling option list.
// Use the actual public dropdown interaction; never set a readonly value.
const choices={gender:{name:'gender',label:'Gender',options:['Female','Male','Transgender']},
  idProofType:{name:'photoIdType',label:'Photo ID Proof',options:['Aadhaar Card','Passport']}};
// Only explicitly mapped native radio groups for stored identity choices.
// Validate the entire browser radio group so clicks cannot deselect a control
// belonging to another pilgrim or an unrelated form.
export function radioChoice(field,visible){
  const elements=field.elements,e=field.element;
  if(!['gender','idProofType'].includes(field.property)||!Array.isArray(elements)||elements.length<2||elements.length>4||elements[0]!==e||!e?.name)return null;
  const all=[...e.ownerDocument.querySelectorAll('input[type="radio"]')].filter(x=>x.name===e.name&&x.form===e.form);
  if(all.length!==elements.length||!all.every(x=>elements.includes(x))||!elements.every(x=>x.isConnected&&x.tagName==='INPUT'&&x.type==='radio'&&x.name===e.name&&x.form===e.form&&visible(x)))return null;
  const permitted=field.property==='gender'?['Male','Female','Other','Transgender']:['Aadhaar Card','Passport'];
  const labels=elements.map(radioLabel);
  if(!labels.every(label=>permitted.some(x=>valueMatches(field.property,x,label)))||new Set(labels.map(x=>x.toLowerCase())).size!==labels.length)return null;
  return elements;
}
export async function populateRadio(field,stillCurrent,visible,settle=()=>new Promise(resolve=>setTimeout(resolve,180))){
  const elements=radioChoice(field,visible);
  if(!elements||!stillCurrent())return 'unavailable';
  if(matchesControl(field))return fieldInvalid(field)?'rejected':'completed';
  if(readField(field))return 'manual';
  const candidates=elements.filter(e=>!e.matches(':disabled,[readonly],[aria-disabled="true"]')&&fieldValueMatches(field,radioLabel(e)));
  if(candidates.length!==1||!stillCurrent()||!radioChoice(field,visible))return 'manual';
  candidates[0].click();await settle();
  return !stillCurrent()?'unavailable':matchesControl(field)&&!fieldInvalid(field)?'completed':'rejected';
}
export function ttdChoiceCheck(field){
  const config=choices[field.property],e=field.element;
  if(!config||!e?.isConnected)return 'missing-control';
  if(!e.matches('input.floating-input[readonly][autocomplete="off"]'))return 'input-shape';
  if(e.matches(':disabled,[aria-disabled="true"]'))return 'disabled';
  if(e.getAttribute('name')!==config.name&&globalThis.TTDRecognition?.indexedIdentity?.(e)?.property!==field.property)return 'name-mismatch';
  if(e.getAttribute('label')!==config.label)return 'label-mismatch';
  try{const url=new URL(e.ownerDocument.location.href);if(url.origin!=='https://ttdevasthanams.ap.gov.in'||url.pathname!=='/pilgrim-details'||
    !['from','flow','flowIdentifier'].every(k=>url.searchParams.getAll(k).length===1&&url.searchParams.get(k)==='sed'))return 'route-mismatch';}catch{return 'route-mismatch';}
  const wrapper=e.parentElement;
  if(!wrapper||wrapper.querySelectorAll('input,select,textarea,[role="combobox"]').length!==1)return 'wrapper-mismatch';
  return 'ready';
}
export function ttdChoice(field){
  return ttdChoiceCheck(field)==='ready'?{wrapper:field.element.parentElement,config:choices[field.property]}:null;
}
export async function openTtdChoice(field,stillCurrent,visible,settle=()=>new Promise(resolve=>setTimeout(resolve,180))){
  const e=field.element,choice=ttdChoice(field);
  if(!choice||!stillCurrent()||!visible(e))return {code:'form-changed'};
  if(readControl(e).trim())return {code:'existing-value'};
  const menu=()=>[...choice.wrapper.querySelectorAll('.dropdown_scroll')].filter(visible);
  // HTMLElement.click() alone does not focus a readonly floating input. The
  // portal's ordinary pointer interaction focuses it before opening its menu.
  if(menu().length===0&&typeof e.focus==='function'){
    e.focus({preventScroll:true});await settle();
    if(!stillCurrent()||!ttdChoice(field)||readControl(e).trim())return {code:'form-changed'};
  }
  // Some custom selects open on mousedown, not click. Dispatch the ordinary
  // DOM event only to the verified, visible readonly control, never requiring
  // a trusted-event override or modifying application state directly.
  if(menu().length===0&&stillCurrent()&&ttdChoice(field)&&!readControl(e).trim()){
    const view=e.ownerDocument.defaultView;
    if(typeof view?.MouseEvent==='function'&&typeof e.dispatchEvent==='function'){
      e.dispatchEvent(new view.MouseEvent('mousedown',{bubbles:true,cancelable:true,view,button:0,buttons:1}));
      await settle();
    }
  }
  if(menu().length===0&&stillCurrent()&&ttdChoice(field)&&!readControl(e).trim()){e.click();await settle();}
  // Some versions attach the click handler to the rendered dropdown icon.
  // Only the unique, observed icon in this already verified wrapper is allowed.
  if(menu().length===0&&stillCurrent()&&ttdChoice(field)&&!readControl(e).trim()){
    const icons=[...choice.wrapper.querySelectorAll('img[alt="dropdown icon"]')].filter(visible);
    if(icons.length===1){icons[0].click();await settle();}
  }
  if(!stillCurrent()||!ttdChoice(field)||readControl(e).trim())return {code:'form-changed'};
  const menus=menu();if(menus.length!==1)return {code:menus.length?'menu-ambiguous':'menu-not-open'};
  const options=[...menus[0].querySelectorAll('ul > li')].filter(visible);
  if(options.length!==choice.config.options.length||!choice.config.options.every(expected=>options.filter(x=>valueMatches(field.property,expected,x.textContent)).length===1))return {code:'options-mismatch'};
  return {code:'menu-ready',options};
}
export async function populateTtdChoice(field,stillCurrent,visible,settle=()=>new Promise(resolve=>setTimeout(resolve,180)),diagnose=()=>{}){
  const e=field.element,choice=ttdChoice(field);
  if(!choice||!stillCurrent()||!visible(e))return 'unavailable';
  if(matchesControl(field))return 'completed';
  if(readControl(e).trim())return 'manual';
  if(!choice.config.options.some(x=>valueMatches(field.property,field.expected,x)))return 'manual';
  const {code,options}=await openTtdChoice(field,stillCurrent,visible,settle);diagnose(code);
  if(code!=='menu-ready')return 'unavailable';
  const matches=options.filter(x=>!x.matches('[disabled],[aria-disabled="true"]')&&valueMatches(field.property,field.expected,x.textContent));
  if(matches.length!==1||!stillCurrent()||matches[0].isConnected===false||!visible(matches[0])||choice.wrapper.contains?.(matches[0])===false||!ttdChoice(field)||readControl(e).trim())return 'manual';
  matches[0].click();await settle();
  if(!stillCurrent())return 'unavailable';
  return matchesControl(field)?'completed':'rejected';
}

