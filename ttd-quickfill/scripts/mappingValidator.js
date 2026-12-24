const defaultGeneralKeys=['mobileNumber','email','country','state','city','pincode'];
const rowKeys=['name','age','gender','idProofType','idProofNumber'];

export function validateMapping(report,booking) {
  const rows=Array.isArray(report?.rows)?report.rows:[];
  const general=Array.isArray(report?.general)?report.general:[];
  // The observed Special Entry Darshan details form has no mobile-number input.
  // A detected or ambiguous mobile input must still be reviewed if it exists.
  const generalKeys=report?.id==='special'&&!general.some(x=>x.property==='mobileNumber'&&(x.confidence||x.reason==='Ambiguous controls'))?defaultGeneralKeys.filter(x=>x!=='mobileNumber'):defaultGeneralKeys;
  const saved=booking?.pilgrims?.length||0;
  const usable=x=>x.confidence>=80&&x.available===true;
  const completeFields=(fields,keys)=>keys.every(key=>{
    const candidates=fields.filter(x=>x.property===key);
    return candidates.length===1&&usable(candidates[0]);
  });
  const formPresent=['form','partial'].includes(report?.status);
  const entries=[...general,...rows.flat()];
  const g=general.filter(usable).length,p=rows.flat().filter(usable).length;
  const missingKeys=(fields,keys)=>keys.filter(key=>!completeFields(fields,[key])).length;
  const missing=formPresent?missingKeys(general,generalKeys)+rows.reduce((n,row)=>n+missingKeys(row,rowKeys),0):0;
  const mismatch=rows.length!==saved;
  const order=rows.map((fields,i)=>({row:i+1,
    savedIndex:!mismatch&&saved>0&&completeFields(fields,rowKeys)?i+1:null,fields}));
  const complete=report?.status==='form'&&completeFields(general,generalKeys)&&rows.length>0&&!mismatch&&
    order.every(row=>row.savedIndex!==null);
  return {rows:rows.length,saved,g,p,missing,mismatch,order,complete,
    confidence:entries.length?Math.round(entries.reduce((sum,x)=>sum+(x.available?x.confidence:0),0)/entries.length):0};
}

