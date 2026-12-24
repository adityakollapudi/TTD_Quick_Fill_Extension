import {Workflow} from '../scripts/workflowManager.js';
import {copyValue} from '../scripts/clipboardManager.js';
import {sensitive} from '../scripts/fieldValidator.js';
const f=globalThis.TTDRecognition, $=id=>document.getElementById(id);
const mock=$('mockForm');
const sample={generalDetails:{mobileNumber:'9000000000',email:'practice@example.invalid',country:'India',state:'Andhra Pradesh',city:'Practice City',pincode:'500001',gothram:'Example'},pilgrims:[]};
const profiles=count=>Array.from({length:count},(_,i)=>({name:'Example Pilgrim '+(i+1),age:25+i*3,gender:i%2?'Female':'Male',idProofType:'Passport',idProofNumber:'TEST'+String(i+1).padStart(4,'0')}));
let config={category:'Angapradakshinam',rows:2,profiles:2,layout:'cards',scenario:'normal'},loadTimer,loading=false;
let runStart=null,elapsed=0,manualRun=false;
const mockInput=(label,type='text')=>'<label>'+label+'<input type="'+type+'"></label>';
const mockSelect=(label,options)=>'<label>'+label+'<select><option value="" label="">Choose...</option>'+options.map(x=>'<option>'+x+'</option>').join('')+'</select></label>';
function rebuild(){
  const idLabel=config.scenario==='unlabeled'?'Reference':'Photo ID Number';
  const fields=()=>[mockInput('Name'),mockInput('Age','number'),mockSelect('Gender',['Male','Female','Other']),mockSelect('Photo ID Proof',['Passport','Aadhaar Card']),mockInput(idLabel)];
  const passengerMarkup=config.layout==='table'?'<div class="table-wrap"><table><thead><tr>'+['Name','Age','Gender','Photo ID Proof',idLabel].map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+Array.from({length:config.rows},()=>'<tr>'+fields().map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':Array.from({length:config.rows},(_,i)=>'<fieldset class="row"><legend>Pilgrim '+(i+1)+'</legend><div class="grid">'+fields().join('')+'</div></fieldset>').join('');
  mock.innerHTML='<section><h3>Seva Details</h3><div class="grid"><label>Number of tickets<input type="number" value="'+config.rows+'" readonly></label><label>Seva date<input type="text" value="Simulation only" readonly></label></div></section><section><h3>General Details</h3><div class="grid">'+mockInput('Mobile Number','tel')+mockInput('Email Address','email')+mockSelect('Country',['India'])+mockSelect('State',['Andhra Pradesh'])+mockInput('City')+(config.scenario==='duplicate'?mockInput('City'):'')+mockInput('Pincode')+mockInput('Gothram')+'</div></section><section><h3>Pilgrim Details</h3>'+passengerMarkup+'</section>';
  const passenger=mock.querySelector('section:last-child');
  if(config.scenario==='disabled')passenger.querySelectorAll('input')[2].disabled=true;
  if(config.scenario==='prefilled')passenger.querySelector('input').value='Existing Test Name';
  // A truly blank selection reads as a blank control, not the displayed prompt.
  mock.querySelectorAll('select').forEach(e=>e.options[0].label='');
}
const adapter={scan(){
  // This is a local synthetic fixture, never a production adapter.
  // Map the explicitly local form using the same semantic sections and field aliases.
  const g=f.section(mock,['general details']), p=f.section(mock,['pilgrim details']);
  return {scope:'practice',verified:!!g&&!!p,structure:'fixture-v1',general:g?f.mapControls(g,f.general,()=>null,true):[],rows:f.rows(p,true)};
}};
let reveal=false,copyPending=false;
const text=(id,value)=>$(id).textContent=value;
function render(w){
  text('readiness',w.state.replaceAll('_',' ')+' | '+sample.pilgrims.length+' synthetic profiles / '+config.rows+' rows');
  const stats=w.counts;
  if(runStart!==null&&((manualRun?stats.all.total>0&&stats.all.done===stats.all.total:!w.state.startsWith('RUNNING'))||['FAILED','CANCELLED'].includes(w.state)))stopClock();
  text('metricMatch',stats.all.done+' / '+stats.all.total);
  text('metricAccuracy',stats.all.total?Math.round(stats.all.done/stats.all.total*100)+'%':'—');
  text('metricBlocked',String(w.fields.filter(x=>['missing','unavailable','rejected','manual','skipped'].includes(x.status)).length));
  $('progress').replaceChildren();
  for(const [label,key] of [['General details','general'],['Pilgrim details','pilgrims'],['Overall','all']]){
    const line=document.createElement('div');line.className='progressline';line.textContent=label+' '+stats[key].done+'/'+stats[key].total;
    const bar=document.createElement('progress');bar.max=stats[key].total||1;bar.value=stats[key].done;bar.setAttribute('aria-label',label);$('progress').append(line,bar);
  }
  const field=w.current, canWork=!manualRun&&['RUNNING_QUICKPASTE','RUNNING_TYPEASSIST','PAUSED','READY'].includes(w.state);
  $('current').replaceChildren();
  if(field){
    const box=document.createElement('div');box.className='current';
    const title=document.createElement('strong');title.textContent=(field.row?'Pilgrim '+field.row+' - ':'General - ')+field.label;
    const value=document.createElement('p');value.className='expected';value.textContent=field.expected==null?'Missing saved value':sensitive(field.property)&&!reveal?'••••••••':String(field.expected);
    const status=document.createElement('p');status.textContent='Status: '+field.status;box.append(title,value,status);$('current').append(box);
  }
  for(const id of ['copy','reveal','focus','check','prev','next','skip'])$(id).disabled=!field||!canWork;
  $('copy').disabled=copyPending||!field||!canWork||field.expected==null;
  $('focus').disabled=!field?.element||!canWork;
  $('reveal').disabled=!field||!canWork||!sensitive(field.property);
  text('reveal',reveal?'Hide value':'Show value');
  $('pause').disabled=!w.state.startsWith('RUNNING');
  $('cancel').disabled=['IDLE','CANCELLED','FAILED'].includes(w.state);
  document.querySelectorAll('[data-mode]').forEach(b=>b.disabled=loading||manualRun||!['READY','PAUSED','COMPLETED'].includes(w.state));
  $('manual').disabled=!manualRun&&(loading||runStart!==null||w.state!=='READY'||stats.all.done!==0);
  text('manual',manualRun?'Stop manual timer':'Time manual entry');
  $('mutate').disabled=loading;
  $('restart').disabled=loading;
  $('clear').disabled=loading;
  text('message',w.message);
  $('review').replaceChildren();
  w.fields.forEach((entry,i)=>{
    const button=document.createElement('button');button.type='button';button.disabled=!canWork;
    button.textContent=(entry.row?'P'+entry.row+' · ':'')+entry.label+' — '+entry.status;
    button.className=entry.status==='completed'?'done':entry.status==='pending'?'pending':'failed';
    button.setAttribute('aria-current',String(i===w.index));button.onclick=()=>{reveal=false;w.select(i);};$('review').append(button);
  });
  mock.querySelectorAll('.assist-target').forEach(e=>e.classList.remove('assist-target'));
  if(canWork&&field?.element?.isConnected)field.element.classList.add('assist-target');
}
const workflow=new Workflow(adapter,structuredClone(sample),render);
function resetClock(){runStart=null;elapsed=0;manualRun=false;updateClock();}
function updateClock(){text('metricTime',((elapsed+(runStart===null?0:performance.now()-runStart))/1000).toFixed(1)+' s');}
function stopClock(){if(runStart!==null)elapsed+=performance.now()-runStart;runStart=null;manualRun=false;updateClock();}
function startClock(manual=false){runStart=performance.now();elapsed=0;manualRun=manual;updateClock();}
setInterval(updateClock,100);
function reset(){reveal=false;resetClock();workflow.booking=structuredClone(sample);if($('missing').checked)workflow.booking.generalDetails=null;workflow.reset();}
function load(){
  clearTimeout(loadTimer);loading=true;workflow.cancel();resetClock();
  config={category:$('category').value,rows:Number($('rowCount').value),profiles:Number($('profileCount').value),layout:$('layout').value,scenario:$('scenario').value};
  sample.pilgrims=profiles(config.profiles);
  $('reject').checked=config.scenario==='reject';$('noPaste').checked=config.scenario==='noPaste';$('missing').checked=config.scenario==='missing';
  text('fixtureTitle',config.category);text('fixtureNote',`${config.profiles} synthetic profiles and ${config.rows} form rows. Category labels are illustrative, not verified live mappings.`);
  text('sampleData',JSON.stringify({generalDetails:$('missing').checked?null:sample.generalDetails,pilgrims:sample.pilgrims},null,2));
  mock.replaceChildren();render(workflow);
  const finish=()=>{loading=false;rebuild();reset();text('fixtureStatus','Scenario ready. Choose an assistance mode or time manual entry.');};
  if(config.scenario==='delayed'){text('fixtureStatus','Simulating a form loading after 2 seconds…');loadTimer=setTimeout(finish,2000);}else finish();
}
$('loadFixture').onclick=load;
$('mutate').onclick=()=>{rebuild();resetClock();if(workflow.state!=='CANCELLED')workflow.guard();text('fixtureStatus','Form controls replaced. Restart to review the new mapping.');};
$('manual').onclick=()=>{if(manualRun){stopClock();render(workflow);text('message','Manual timer stopped.');return;}startClock(true);render(workflow);text('message','Manually enter the synthetic reference values. Timer stops when every planned field matches.');};
load();
document.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{reveal=false;startClock();workflow.start(b.dataset.mode);});
$('copy').onclick=async()=>{
  const field=workflow.current;if(copyPending||!field||!workflow.guard())return;
  const generation=workflow.generation;copyPending=true;
  $('copy').disabled=true;
  const copied=await copyValue(field.expected);
  copyPending=false;
  if(workflow.current!==field||workflow.generation!==generation){render(workflow);return;}
  workflow.message=copied?'Copied. Paste it manually into the highlighted field.':'Clipboard denied. Show the expected value and copy it manually.';
  if(!copied)reveal=true;render(workflow);if(copied)field.element?.focus();
};
$('focus').onclick=()=>{if(workflow.guard())workflow.current?.element?.focus();};
$('clearClipboard').onclick=async()=>{
  if(copyPending||!confirm('Replace your current clipboard with empty text?'))return;
  copyPending=true;
  const ok=await copyValue('');
  copyPending=false;
  text('message',ok?'Clipboard cleared.':'Clipboard clear was denied. Clear it manually.');
};
$('reveal').onclick=()=>{reveal=!reveal;render(workflow);};
$('check').onclick=()=>{reveal=false;workflow.check();};
$('prev').onclick=()=>{reveal=false;workflow.select(workflow.index-1);};
$('next').onclick=()=>{reveal=false;workflow.select(workflow.index+1);};
$('skip').onclick=()=>{reveal=false;workflow.skip();};
$('pause').onclick=()=>workflow.pause();
$('cancel').onclick=()=>{reveal=false;workflow.cancel();};
$('restart').onclick=reset;
$('missing').onchange=()=>{if(!loading){text('sampleData',JSON.stringify({generalDetails:$('missing').checked?null:sample.generalDetails,pilgrims:sample.pilgrims},null,2));reset();}};
$('clear').onclick=()=>{rebuild();reset();};
// Only mapped local fixture fields are read, and only during a guided session.
mock.addEventListener('input',event=>{
  if($('reject').checked&&workflow.state==='RUNNING_QUICKFILL'&&event.target.matches('input'))event.target.value='';
  if(!workflow.fields.some(field=>field.element===event.target))return;
  if(['COMPLETED','PAUSED','READY'].includes(workflow.state)){
    if(workflow.recheck()){if(workflow.state==='COMPLETED'&&workflow.counts.all.done!==workflow.counts.all.total){workflow.state='PAUSED';workflow.message='A previously matching value changed.';}render(workflow);}return;
  }
  if(!['RUNNING_QUICKPASTE','RUNNING_TYPEASSIST'].includes(workflow.state))return;
  if(workflow.current?.element===event.target){
    reveal=false;workflow.check();
  }else if(workflow.recheck())render(workflow);
});
mock.addEventListener('paste',event=>{if($('noPaste').checked&&event.target===workflow.current?.element){event.preventDefault();text('message','Practice field rejects paste. Type the value manually.');}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){reveal=false;if(manualRun)stopClock();if(workflow.state.startsWith('RUNNING'))workflow.pause();else render(workflow);}});
window.addEventListener('pagehide',()=>{clearTimeout(loadTimer);reveal=false;workflow.cancel();});
