import {validateMapping} from '../scripts/mappingValidator.js';
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const methods={table:'Table rows',group:'Explicit groups',indexed:'Indexed field names',structure:'Individual row containers',single:'Single pilgrim',none:'Not recognized'};
const issues={'no-rows':'No independently identifiable pilgrim rows.','ambiguous':'Ambiguous or incomplete row boundaries; review manually.','row-limit':'More than six rows; QuickFill is unavailable.','ticket-count-mismatch':'Expected pilgrim count differs from detected rows; QuickFill is unavailable.','ticket-count-ambiguous':'Ticket count could not be uniquely recognized.'};
const statuses={outside:'Open the official TTD portal',unsupported:'Official portal · booking category not recognized',
 waiting:'Booking page detected · waiting for details form',partial:'Partial form structure detected',
 form:'Booking form structure detected',unavailable:'Connection unavailable. Click Refresh to retry.',
 'access-denied':'Browser denied access to the official tab. Allow site access for this extension, then click Refresh.',
 'attach-failed':'Could not attach the extension to this tab. Reload the extension, then click Refresh.',
 'scan-error':'Connected, but the form scanner could not read the page structure.',
 'unsupported-metadata':'Connected, but the detected form metadata is unsupported.',
 'storage-unavailable':'Local storage protection could not be initialized. Reload the extension.',
 changed:'The active tab changed during recognition. Click Refresh.'};
function fields(list) {
  return '<ul class="map-fields">'+list.map(x=>'<li><span>'+esc(x.label)+'</span><small>'+
    (x.confidence?esc(x.type)+' · '+esc(x.confidence)+'% · '+(x.required?'required':'requirement not declared')+' · '+(x.available?'available':'unavailable'):esc(x.reason))+'</small></li>').join('')+'</ul>';
}
export function integrationStatus(report,booking) {
  const stats=validateMapping(report,booking);
  const status=statuses[report?.status]||'Checking active tab…';
  return `<section class="card integration"><div class="card-title"><h2>TTD website integration</h2><button class="secondary" data-action="scan">Refresh</button></div>
  <p role="status">${esc(status)}</p>
  ${report?.category?'<p>Category: '+esc(report.category)+'</p>':''}
  ${report?.website?`<dl><dt>Saved pilgrims</dt><dd>${stats.saved}</dd><dt>Detected rows</dt><dd>${stats.rows}</dd>
  ${report.rowInfo?`<dt>Row recognition</dt><dd>${esc(methods[report.rowInfo.strategy])}</dd>${report.id==='arjitha'?'<dt>Seva tickets</dt><dd>'+esc(report.rowInfo.ticketCount??'Not detected')+'</dd><dt>Explicit pilgrim count</dt>':'<dt>Tickets on form</dt>'}<dd>${report.rowInfo.expectedRows??'Not detected'}</dd>`:''}
  <dt>General fields</dt><dd>${stats.g}</dd><dt>Pilgrim fields recognized</dt><dd>${(report.rows||[]).flat().filter(x=>x.confidence>=80).length}</dd><dt>Currently available pilgrim fields</dt><dd>${stats.p}</dd><dt>Available-field score</dt><dd>${stats.confidence}%</dd><dt>Unresolved or unavailable fields</dt><dd>${stats.missing}</dd></dl>${issues[report.rowInfo?.issue]?`<p role="status">${esc(issues[report.rowInfo.issue])}</p>`:''}`:'<p>Only the official HTTPS portal is inspected.</p>'}
  ${report?.status==='form'||report?.status==='partial'?`<p class="muted">Detected structure is provisional; review the field list and results.</p>
  <p>${['special','arjitha'].includes(report.id)&&report.verifiedRoute?(stats.complete?'Candidate mapping complete':'Mapping incomplete'):'Read-only candidate mapping; not a verified category schema'}${stats.mismatch?' · passenger count mismatch':''}</p>
  <details><summary>Inspect detected fields</summary><strong>Seva selection (metadata only)</strong>${report.selection?.length?fields(report.selection):'<p>No selection fields recognized.</p>'}<strong>General details</strong>${fields(report.general||[])}
  ${report.categoryInfo?`<strong>Applicant fields (metadata only)</strong>${fields(report.categoryInfo.applicant)}<strong>Address fields (metadata only)</strong>${fields(report.categoryInfo.address)}<p>Visible file controls: ${report.categoryInfo.fileControls}. Select any requested files manually.</p>`:''}
  ${stats.order.map(r=>'<strong>Row '+r.row+(r.savedIndex?' → saved pilgrim '+r.savedIndex:' · unassigned')+'</strong>'+fields(r.fields)).join('')}</details>`:''}
  <p class="muted">Recognition is read-only. Only an explicit QuickFill action on a supported Special Entry Darshan or Arjitha Seva details form can enter details; nothing is submitted by the extension.</p></section>`;
}

