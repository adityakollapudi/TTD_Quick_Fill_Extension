const generalKeys=['email','city','state','country','pincode'];
const rowKeys=['name','age','gender','idProofType','idProofNumber'];
const complete=(fields,keys)=>keys.every(key=>fields?.filter(x=>x.property===key&&x.confidence>=80).length===1);
const anchors=['name','age','idProofNumber'];
export function canSedFill(report,booking){
 return report?.id==='special'&&report.verifiedRoute===true&&report.status==='form'&&report.rows?.length>0&&report.rows.length<=6&&booking?.generalDetails&&booking.pilgrims?.length>=report.rows.length&&report.rows.every(r=>complete(r,anchors)&&!r.some(x=>x.reason==='Ambiguous controls'));
}
export function assistPanel(report,booking,active='pilgrim'){
 const ready=active==='pilgrim'&&canSedFill(report,booking),sed=report?.id==='special'&&report.verifiedRoute;
 const found=(report?.general||[]).filter(x=>generalKeys.includes(x.property)&&x.confidence>=80).length+(report?.rows||[]).flat().filter(x=>rowKeys.includes(x.property)&&x.confidence>=80).length;
 const total=generalKeys.length+rowKeys.length*(report?.rows?.length||0);
 const rowIssue=report?.rowInfo?.issue;
 const blocked={'ticket-count-mismatch':'The number of tickets does not match the detected pilgrim rows. Refresh after checking the form.','ticket-count-ambiguous':'The ticket count could not be read reliably. Check the form manually.','row-limit':'QuickFill supports up to six pilgrims on a single form.','ambiguous':'The pilgrim rows cannot be separated reliably. Expand Inspect detected fields or enter the details manually.','no-rows':'Waiting for the pilgrim details fields to appear.'};
 const reason=ready?`${found}/${total} fields recognized. Select the saved pilgrim for each row. Unrecognized fields, unsupported controls and existing values stay manual.`:sed?(blocked[rowIssue]||(report.rows?.length>(booking?.pilgrims?.length??0)?'Save enough distinct pilgrim profiles for every detected row.':'Special Entry Darshan recognized. Each row must have a unique name, age and photo ID number mapping; save enough pilgrim profiles and general details. Expand Inspect detected fields for details.')):report?.status==='outside'?'Open the official Special Entry Darshan details form.':report?.status==='form'?'Form recognized. Live field entry is currently limited to Special Entry Darshan.':'A supported live details form is not available.';
 const profileLabel=(p,j)=>`Pilgrim ${j+1}${Number.isInteger(p.age)?` · ${p.age} yrs`:''}${['Male','Female','Other'].includes(p.gender)?` · ${p.gender}`:''}${['Aadhaar Card','Passport'].includes(p.idProofType)?` · ${p.idProofType}`:''}`;
 const rows=ready?report.rows.map((_,i)=>`<label>Form pilgrim ${i+1}<select data-sed-row="${i}"><option value="">Choose saved pilgrim</option>${booking.pilgrims.map((p,j)=>`<option value="${j}">${profileLabel(p,j)}</option>`).join('')}</select></label>`).join(''):'';
 return `<section class="card" id="assist-panel"><div class="card-title"><h2>Data-entry assistance</h2><span class="count">${sed?'Special Entry Darshan':'Preview'}</span></div>
 <p>${active!=='pilgrim'?'This category is preparation and recognition only. Switch to Pilgrim Booking for supported Special Entry Darshan assistance.':reason}</p><dl><dt>General details</dt><dd>${booking?.generalDetails?'Saved':'Not saved'}</dd><dt>Saved pilgrims</dt><dd>${booking?.pilgrims?.length??0}</dd><dt>Detected rows</dt><dd>${report?.rows?.length??0}</dd></dl>
 ${ready?`<div class="sed-rows">${rows}</div><p class="muted">Choose the matching saved profile for each row. Select the same Gender and Photo ID Proof on TTD if needed. Conflicting existing values prevent the entire pilgrim row from filling.</p>`:''}
 <div class="assist-modes"><button class="primary" data-action="sed-fill" ${ready?'':'disabled'}>QuickFill</button><button class="secondary" data-action="sed-quickpaste" ${ready?'':'disabled'}>Quick Paste</button><button class="secondary" data-action="sed-typeassist" ${ready?'':'disabled'}>Type Assist</button></div>
 ${ready?'<p class="muted">QuickFill enters recognized blanks. Quick Paste copies one field at a time for you to paste. Type Assist guides manual typing and dropdown selection.</p>':''}
 <p id="sed-result" role="status"></p>${ready?'<button class="secondary wide" data-action="choice-check">Check dropdown compatibility</button>':''}<a class="secondary wide" href="../practice/practice.html" target="_blank" rel="noopener">Open Local Testing Lab</a>
 <p class="muted">Only your selected saved details are entered on the supported form, on your click. No booking, payment or verification is automated.</p></section>`;
}
