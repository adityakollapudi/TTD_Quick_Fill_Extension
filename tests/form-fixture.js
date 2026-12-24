(async()=>{
  const f=globalThis.TTDRecognition;
  const url='https://ttdevasthanams.ap.gov.in/apd/slot-booking';
  const form=document.querySelector('#form'),results=document.querySelector('#results');
  const checks=[];
  function check(test,label){checks.push((test?'PASS ':'FAIL ')+label);results.textContent=checks.join('\n');}
  const scan=()=>f.detect(document,url);
  check(scan().status==='waiting','waiting for details');
  form.innerHTML='<section><h2>Seva Details</h2><label>Number of Tickets<input type="number"></label></section>'+
    '<section><h2>General Details</h2><label>Mobile Number<input required></label><label>Email Address<input type="email"></label>'+
    '<label>Country<select><option>India</option></select></label><label>State<input></label>'+
    '<label>City<input></label><label>Pincode<input></label><label>OTP<input name="otp"></label></section>'+
    '<section><h2>Pilgrim Details</h2><table><thead><tr><th>Name</th><th>Age</th><th>Gender</th><th>Photo ID Proof</th><th>Photo ID Number</th></tr></thead><tbody></tbody></table></section>';
  const body=form.querySelector('tbody');
  const newRow=()=>{const row=body.insertRow();row.innerHTML='<td><input></td><td><input type="number"></td><td><select><option>Other</option></select></td><td><select><option>Passport</option></select></td><td><input></td>';return row;};
  // Exercise the real content observer with a synthetic Chrome runtime and a local URL override.
  let changes=0,listener;
  const actual=f.detect;
  f.detect=(root)=>actual(root,url);
  window.chrome??={};
  window.chrome.runtime={id:'test-extension',getURL:path=>'chrome-extension://test-extension/'+path,sendMessage:async()=>{changes++;},
    onMessage:{addListener:fn=>listener=fn,removeListener:()=>listener=null}};
  const script=document.createElement('script');script.src='../ttd-quickfill/scripts/content.js';
  await new Promise((resolve,reject)=>{script.onload=resolve;script.onerror=reject;document.body.append(script)});
  const initial=changes;
  newRow();
  await new Promise(r=>setTimeout(r,350));
  let report=scan();
  check(changes>initial,'mutation observer reports added row');
  check(report.status==='form'&&report.general.filter(x=>x.confidence).length===6,'six general fields, OTP excluded');
  check(report.selectionSection&&report.selection[0]?.property==='ticketCount','seva section detected without edits');
  check(report.rows.length===1&&report.rows[0].every(x=>x.confidence),'one complete table row');
  check(report.rows[0][2].type==='select','dropdown recognized');
  newRow();
  await new Promise(r=>setTimeout(r,350));
  check(scan().rows.length===2,'second row dynamically recognized');
  const input=body.rows[0].cells[4].firstElementChild;
  input.value='SYNTHETIC_SECRET';
  listener({type:'ttd:scan'},{id:'test-extension',url:'chrome-extension://test-extension/background/service-worker.js'},r=>{check(!JSON.stringify(r).includes(input.value),'no control values in report');});
  let rejected=true;listener({type:'ttd:scan',payload:'bad'},{id:'test-extension',url:'chrome-extension://test-extension/background/service-worker.js'},()=>rejected=false);
  listener({type:'ttd:scan'},{id:'test-extension',url:'https://evil.example/',tab:{id:1}},()=>rejected=false);
  check(rejected,'malformed and unauthorized messages rejected');
  input.disabled=true;
  check(scan().rows[0][4].available===false,'disabled control reported');
  form.querySelector('section:nth-child(2)').insertAdjacentHTML('beforeend','<label>City<input></label>');
  check(scan().general.find(x=>x.property==='city').confidence===0,'ambiguous duplicate unresolved');
  document.querySelector('h1').textContent='Booking history';
  check(scan().status==='unsupported','unsupported heading ignored');
  form.replaceChildren();
  document.querySelector('h1').textContent='Angapradakshinam';
  check(scan().status==='waiting','removed form resets detection');
  // Observed SED ordering, with a single flat row and only five general fields.
  const sedUrl='https://ttdevasthanams.ap.gov.in/pilgrim-details?from=sed&flow=sed&flowIdentifier=sed';
  document.querySelector('h1').textContent='Special Entry Darshan Availability';
  form.innerHTML='<section><h2>Darshan Details</h2><p>Example selection only</p></section><section><h2>Pilgrim Details</h2><div><label>Name<input></label><label>Age<input type="number"></label><label>Gender<select><option>Other</option></select></label><label>Photo ID Proof<select><option>Passport</option></select></label><label>Photo ID Number<input></label></div></section><section><h2>General Details</h2><label>Email<input type="email"></label><label>City<input></label><label>State<input></label><label>Country<input></label><label>Pincode<input></label></section>';
  const sedScan=()=>actual(document,sedUrl);let sedReport=sedScan();
  check(sedReport.id==='special'&&sedReport.status==='form'&&sedReport.rows.length===1&&sedReport.general.filter(x=>x.confidence).length===5,'SED heading, flat single row, pilgrim-first layout, five general fields');
  form.insertBefore(form.lastElementChild,form.children[1]);sedReport=sedScan();
  check(sedReport.rows.length===1&&sedReport.general.filter(x=>x.confidence).length===5,'SED general-first layout');
  form.querySelector('section:last-child div').insertAdjacentHTML('beforeend','<label>Name<input></label>');
  check(sedScan().rows.length===0,'ambiguous flat row refused');
  const pilgrimSection=form.querySelector('section:last-child');
  const rowHtml='<div><label>Name<input></label><label>Age<input type="number"></label><label>Gender<select><option>Other</option></select></label><label>Photo ID Proof<select><option>Passport</option></select></label><label>Photo ID Number<input></label></div>';
  const summary=form.firstElementChild;summary.innerHTML='<h2>Darshan Details</h2><div><span>No. of Tickets</span><span>3</span></div>';
  pilgrimSection.innerHTML='<h2>Pilgrim Details</h2>'+rowHtml.repeat(3);
  sedReport=sedScan();check(sedReport.status==='form'&&sedReport.rows.length===3&&sedReport.rowInfo.strategy==='structure'&&sedReport.rowInfo.expectedRows===3,'three ordinary row containers and matching ticket count');
  pilgrimSection.append(pilgrimSection.children[1]);check(!TTDMessages.sameReport(sedReport,sedScan()),'reordered rows invalidate previous profile mapping');
  const ticket=summary.querySelector('span:last-child');ticket.textContent='2';
  check(sedScan().status==='partial'&&sedScan().rowInfo.issue==='ticket-count-mismatch','ticket count mismatch blocks assistance');
  pilgrimSection.lastElementChild.remove();check(sedScan().status==='form'&&sedScan().rows.length===2,'row removal resolves mismatch');
  const keys=['name','age','gender','idProofType','idProofNumber'];
  pilgrimSection.innerHTML='<h2>Pilgrim Details</h2>'+Array.from({length:6},(_,i)=>keys.map(k=>`<input name="pilgrims[${i}].${k}">`).join('')).join('');
  ticket.textContent='6';sedReport=sedScan();check(sedReport.status==='form'&&sedReport.rows.length===6&&sedReport.rowInfo.strategy==='indexed','six indexed rows without wrappers');
  check(TTDMessages.report(sedReport)!==null&&!JSON.stringify(sedReport).includes('pilgrims['),'metadata validates without raw field names');
  pilgrimSection.insertAdjacentHTML('beforeend','<input name="pilgrims[6].name">');
  check(sedScan().status==='partial'&&sedScan().rowInfo.issue==='row-limit','seventh indexed row blocked');
  document.querySelector('h1').textContent='Group Seva Registration';
  const member='<fieldset><legend>Member 1</legend><label>Member Name<input></label><label>Member Age<input type="number"></label><label>Member Gender<select><option>Other</option></select></label><label>Photo ID Proof<select><option>Passport</option></select></label><label>Photo ID Number<input></label></fieldset>';
  form.innerHTML='<section><h2>Group Coordinator Details</h2><label>Group Coordinator Name<input value="PRIVATE SYNTHETIC"></label><label>Photo<input type="file"></label></section><section><h2>Group Members</h2>'+member+member.replace('Member 1','Member 2')+'</section><section><h2>Contact Details</h2><label>Email<input type="email"></label><label>Address<textarea></textarea></label><label>District<input></label></section>';
  const groupReport=actual(document,'https://ttdevasthanams.ap.gov.in/example-category');
  check(groupReport.id==='group'&&!groupReport.verifiedRoute&&groupReport.rows.length===2,'group member rows recognized provisionally');
  check(groupReport.categoryInfo.applicant.some(x=>x.property==='name'&&x.confidence)&&groupReport.categoryInfo.address.length===2&&groupReport.categoryInfo.fileControls===1,'applicant, address and file-control metadata recognized separately');
  check(TTDMessages.report(groupReport)!==null&&!JSON.stringify(groupReport).includes('PRIVATE SYNTHETIC'),'category report contains metadata only');
  window.dispatchEvent(new Event('pagehide'));check(listener===null,'observer listener disconnected on pagehide');
  document.title=checks.some(x=>x.startsWith('FAIL'))?'FAIL - TTD fixture':'PASS - TTD fixture';
})().catch(error=>{document.querySelector('#results').textContent+='\nFAIL '+error.message;document.title='FAIL - TTD fixture';});
