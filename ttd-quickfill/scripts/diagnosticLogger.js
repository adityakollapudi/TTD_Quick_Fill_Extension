const codes=new Set(['STORAGE_READ_FAILED','STORAGE_WRITE_FAILED','STORAGE_SCHEMA_INVALID','STORAGE_ACCESS_FAILED','MESSAGE_REJECTED','SCAN_UNAVAILABLE','BACKUP_INVALID','BACKUP_RESTORE_FAILED','PREFERENCE_WRITE_FAILED','WORKFLOW_INTERRUPTED','CLIPBOARD_DENIED']);
const events=[];
export function diagnostic(code){
  if(codes.has(code)){
    events.push({code,time:new Date().toISOString()});
    if(events.length>30)events.shift();
  }
}
export function diagnosticReport(version){
  const safeVersion=/^\d+\.\d+\.\d+(?:-beta)?$/.test(version)?version:'unknown';
  return ['TTD QuickFill '+safeVersion,'Local session diagnostics (no profile data or URLs)',...events.map(x=>x.time+' '+x.code)].join('\n');
}
