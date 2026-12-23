import {matchesControl, readControl, valueMatches} from './fieldValidator.js';
export function supportedControl(element){
  return element?.isConnected && !element.matches(':disabled,[readonly],[aria-disabled="true"]') &&
    (element.tagName==='SELECT'||element.tagName==='TEXTAREA'||(element.tagName==='INPUT'&&['text','tel','email','number'].includes(element.type)));
}
export async function populate(field,stillCurrent,settle=()=>new Promise(resolve=>setTimeout(resolve,180))){
  const element=field.element;
  if(!stillCurrent()||!supportedControl(element))return 'unavailable';
  if(matchesControl(field))return 'completed';
  if(readControl(element).trim())return 'manual';
  let value=String(field.expected);
  if(element.tagName==='SELECT'){
    const options=[...element.options].filter(option=>!option.disabled&&!option.closest('optgroup[disabled]')&&valueMatches(field.property,value,option.label));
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

