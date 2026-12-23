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
export function readControl(element){
  if(element.tagName==='SELECT')return element.value===''?'':element.selectedOptions[0]?.label??'';
  return element.value??'';
}
export function matchesControl(field){
  return field.element?.isConnected&&valueMatches(field.property,field.expected,readControl(field.element));
}
export const sensitive=property=>['idProofNumber','mobileNumber','email'].includes(property);


