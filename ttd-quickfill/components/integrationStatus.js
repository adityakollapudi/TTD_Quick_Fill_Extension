import {validateMapping} from '../scripts/mappingValidator.js';
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const statuses={outside:'Open the official TTD portal',unsupported:'Official portal · booking category not recognized',
 waiting:'Booking page detected · waiting for details form',partial:'Partial form structure detected',
 form:'Booking form structure detected',unavailable:'Reload the official tab to connect the extension'};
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
  <dt>General fields</dt><dd>${stats.g}</dd><dt>Pilgrim fields</dt><dd>${stats.p}</dd><dt>Mapping confidence</dt><dd>${stats.confidence}%</dd><dt>Unresolved fields</dt><dd>${stats.missing}</dd></dl>`:'<p>Only the official HTTPS portal is inspected.</p>'}
  ${report?.status==='form'||report?.status==='partial'?`<p class="muted">Provisional mapping. The live details form has not been verified.</p>
  <p>${stats.complete?'Candidate mapping complete':'Mapping incomplete'}${stats.mismatch?' · passenger count mismatch':''}</p>
  <details><summary>Inspect detected fields</summary><strong>Seva selection (metadata only)</strong>${report.selection?.length?fields(report.selection):'<p>No selection fields recognized.</p>'}<strong>General details</strong>${fields(report.general||[])}
  ${stats.order.map(r=>'<strong>Row '+r.row+(r.savedIndex?' → saved pilgrim '+r.savedIndex:' · unassigned')+'</strong>'+fields(r.fields)).join('')}</details>`:''}
  <p class="muted">Read-only recognition. No details are entered or submitted.</p></section>`;
}

