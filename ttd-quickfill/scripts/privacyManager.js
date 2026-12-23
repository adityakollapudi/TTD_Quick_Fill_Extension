export function mask(value){
  const text=String(value??'');
  if(!text)return '-';
  return text.length>4?'XXXX-'+text.slice(-Math.min(4,text.length-1)):'XXXX';
}
export function displayValue(key,value,reveal=false){
  if(value===undefined||value===null||value==='')return '-';
  if(reveal)return String(value);
  if(['idProofNumber','mobileNumber'].includes(key))return mask(value);
  if(key==='email')return 'Hidden email';
  if(['city','pincode','gothram'].includes(key))return 'Hidden';
  return String(value);
}
