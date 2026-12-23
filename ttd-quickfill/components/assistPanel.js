export function assistPanel(report,booking){
  const reason=report?.status==='form'?'This form is only provisionally mapped. Live field interaction is disabled.':
    report?.status==='outside'?'Open the official portal to inspect its form. Live mappings still require verification.':
    'A verified live details form is not available.';
  return `<section class="card" id="assist-panel"><div class="card-title"><h2>Data-entry assistance</h2><span class="count">Preview</span></div>
    <p>${reason}</p><dl><dt>General details</dt><dd>${booking?.generalDetails?'Saved':'Not saved'}</dd>
    <dt>Saved pilgrims</dt><dd>${booking?.pilgrims?.length??0}</dd><dt>Detected rows</dt><dd>${report?.rows?.length??0}</dd></dl>
    <div class="assist-modes"><button class="primary" disabled>QuickFill</button><button class="secondary" disabled>Quick Paste</button><button class="secondary" disabled>Type Assist</button></div>
    <a class="secondary wide" href="../practice/practice.html" target="_blank" rel="noopener">Open practice workspace</a>
    <p class="muted">Practice uses synthetic profiles only; your saved details stay local.</p></section>`;
}

