// Only normalize harmless whitespace and non-identity enumerated choices.
const folded=new Set(['country','state','city','gender','idProofType']);
export function normalizeValue(property,value) {
  const text=String(value??'').trim();
  if(['idProofNumber','mobileNumber','pincode','age'].includes(property)) return text;
  if(property==='email'){
    const at=text.lastIndexOf('@');
    return at<0?text:text.slice(0,at+1)+text.slice(at+1).toLowerCase();
  }
  const compact=text.replace(/\s+/g,' ');
  return folded.has(property)?compact.toLowerCase():compact;
}
export function valueMatches(property,expected,actual){
  return normalizeValue(property,expected)!==''&&normalizeValue(property,expected)===normalizeValue(property,actual);
}
// Only expand documented Indian address abbreviations in the India context.
// Identity numbers, names and other countries are never rewritten.
const states={AP:'Andhra Pradesh',AR:'Arunachal Pradesh',AS:'Assam',BR:'Bihar',CG:'Chhattisgarh',GA:'Goa',GJ:'Gujarat',HR:'Haryana',HP:'Himachal Pradesh',JH:'Jharkhand',KA:'Karnataka',KL:'Kerala',MP:'Madhya Pradesh',MH:'Maharashtra',MN:'Manipur',ML:'Meghalaya',MZ:'Mizoram',NL:'Nagaland',OD:'Odisha',PB:'Punjab',RJ:'Rajasthan',SK:'Sikkim',TN:'Tamil Nadu',TS:'Telangana',TG:'Telangana',TR:'Tripura',UP:'Uttar Pradesh',UK:'Uttarakhand',WB:'West Bengal',DL:'Delhi',CH:'Chandigarh',PY:'Puducherry',LA:'Ladakh',JK:'Jammu and Kashmir',AN:'Andaman and Nicobar Islands',LD:'Lakshadweep'};
export function addressValue(property,value,country){
  const text=String(value??'').trim();
  if(property==='country'&&/^(india|in)$/i.test(text))return 'India';
  if(property==='state'&&/^(india|in)$/i.test(String(country??'').trim()))return states[text.toUpperCase()]??text;
  return text;
}
export function fieldValueMatches(field,actual){
  const normalize=v=>['state','country'].includes(field.property)?addressValue(field.property,v,field.country):v;
  return valueMatches(field.property,normalize(field.expected),normalize(actual));
}
export function readControl(element){
  if(element.tagName==='SELECT'){
    const option=element.selectedOptions?.[0];
    return element.value===''||option?.disabled&&/^(?:please\s+)?(?:select|choose)(?:\s+(?:a|an|your))?(?:\s+(?:gender|photo id proof|id proof|country|state|option))?\s*[-–—]*$/i.test(option.label.trim())?'':option?.label??'';
  }
  return element.value??'';
}
export function radioLabel(element){
  const labels=Array.from(element.labels??[]);
  return labels.length===1?String(labels[0].textContent??'').trim():String(element.getAttribute?.('aria-label')??'').trim();
}
export function readField(field){
  if(Array.isArray(field.elements)){
    const selected=field.elements.filter(e=>e.checked);
    return selected.length===1?radioLabel(selected[0])||'Unrecognized selected option':selected.length?'Multiple selected options':'';
  }
  if(field.element?.type==='radio')return field.element.checked?(radioLabel(field.element)||'Unrecognized selected option'):'';
  if(field.element?.type==='checkbox')return field.element.checked?'Checked option':'';
  return field.element?readControl(field.element):'';
}
export function matchesControl(field){
  return !!field.element?.isConnected&&fieldValueMatches(field,readField(field));
}
// DOM validation signals only; never inspect or override framework state.
export function fieldInvalid(field){
  const elements=field.elements??[field.element];
  return elements.some(e=>e?.isConnected&&(e.getAttribute?.('aria-invalid')==='true'||e.validity?.valid===false));
}
export const sensitive=property=>['idProofNumber','mobileNumber','email'].includes(property);


