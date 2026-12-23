import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';

const profile = mkdtempSync(join(tmpdir(),'quickfill-test-'));
const chrome = spawn(process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  ['--headless=new','--no-first-run','--no-default-browser-check','--disable-sync',
   '--user-data-dir='+profile,'--remote-debugging-pipe','--enable-unsafe-extension-debugging','about:blank'],
  {stdio:['ignore','ignore','inherit','pipe','pipe'],windowsHide:true});
let buffer='', id=0;
const requests=new Map();
chrome.stdio[4].on('data',chunk=>{
  buffer+=chunk;
  while(buffer.includes('\0')){
    const end=buffer.indexOf('\0');
    const msg=JSON.parse(buffer.slice(0,end));
    buffer=buffer.slice(end+1);
    requests.get(msg.id)?.(msg);
    requests.delete(msg.id);
  }
});
function call(method,params={},sessionId){
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error(method+' timed out')),8000);
    requests.set(++id,msg=>{
      clearTimeout(timer);
      if(msg.error) reject(Error(msg.error.message));
      else resolve(msg.result);
    });
    chrome.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0');
  });
}
const exited=new Promise(done=>chrome.once('exit',done));
chrome.once('exit',code=>{
  for(const complete of requests.values()) complete({error:{message:'Chrome exited with code '+code}});
  requests.clear();
});
try {
  console.log((await call('Browser.getVersion')).product);
  const extension=await call('Extensions.loadUnpacked',{path:resolve('ttd-quickfill')});
  const {targetId}=await call('Target.createTarget',{url:'chrome-extension://'+extension.id+'/popup/popup.html'});
  const {sessionId}=await call('Target.attachToTarget',{targetId,flatten:true});
  async function evaluate(expression){
    const result=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true},sessionId);
    if(result.exceptionDetails) throw Error(result.exceptionDetails.exception.description);
    return result.result.value;
  }
  async function ready(){
    for(let i=0;i<80;i++){
      await new Promise(done=>setTimeout(done,50));
      if(await evaluate("document.querySelector('#view h1') !== null")) return;
    }
    throw Error(await evaluate('document.body.innerText'));
  }
  async function click(selector){
    await evaluate('document.querySelector('+JSON.stringify(selector)+').click()');
    await new Promise(done=>setTimeout(done,150));
    await ready();
  }
  const title=()=>evaluate("document.querySelector('#view h1').textContent");
  await ready();
  assert.equal(await title(),'Pilgrim Booking');
  for(const category of ['srivani','srivari','group']) await click('[data-route='+category+']');
  assert(await evaluate("document.body.innerText.includes('General Details')"));

  await click('[data-route=settings]');
  await click('#largerText');
  await call('Page.reload',{},sessionId);
  await ready();
  assert.equal(await title(),'Group Seva');
  assert(await evaluate("document.documentElement.classList.contains('large')"));
  assert(await evaluate('document.body.scrollWidth<=document.documentElement.scrollWidth'));
  await click('[data-route=settings]');
  await click('#rememberCategory');
  assert.equal(await evaluate("chrome.storage.local.get('preferences').then(x=>x.preferences.category)"),undefined);
  await call('Page.reload',{},sessionId);
  await ready();
  assert.equal(await title(),'Pilgrim Booking');
  await click('[data-route=settings]');
  await click('[data-action=reset]');
  assert.deepEqual(await evaluate('chrome.storage.local.get(null)'),{preferences:{category:'pilgrim',largerText:false,rememberCategory:true}});
  console.log('PASS: unpacked extension, navigation, preferences, reload and reset');
} finally {
  if(chrome.exitCode===null) await call('Browser.close').catch(()=>chrome.kill());
  await exited;
  rmSync(profile,{recursive:true,force:true,maxRetries:5});
}



