export async function copyValue(value,clipboard=globalThis.navigator?.clipboard){
  try{
    if(!clipboard?.writeText)throw Error('Clipboard unavailable');
    await clipboard.writeText(String(value));return true;
  }catch{return false;}
}

