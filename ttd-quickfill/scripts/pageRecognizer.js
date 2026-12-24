// Shared namespace in the isolated content-script world.
(() => {
  const flow = globalThis.TTDRecognition ??= {};
  const origin = 'https://ttdevasthanams.ap.gov.in';
  const normalize = s => String(s ?? '').replace(/([a-z])([A-Z])/g,'$1 $2')
    .toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const categories=Object.values(globalThis.TTDCategoryAdapters.adapters).map(x=>[x.id,x.label,x.heading]);
  function recognize(url, headings) {
    let parsed;
    try {parsed=new URL(url);} catch {return {website:false,category:null};}
    if(parsed.origin!==origin) return {website:false,category:null};
    const names=headings.map(normalize);
    const matches=categories.filter(entry=>names.some(name=>entry[2].test(name)));
    // Observed SED details route. This identifies the category, not the actual
    // field DOM or permission to write to it.
    const sedRoute=parsed.pathname==='/pilgrim-details'&&['from','flow','flowIdentifier'].every(key=>parsed.searchParams.getAll(key).length===1&&parsed.searchParams.get(key)==='sed');
    if(sedRoute&&matches.length===0)matches.push(categories.find(entry=>entry[0]==='special'));
    if(matches.length!==1) return {website:true,category:null,verifiedRoute:false};
    const [id,category]=matches[0];
    if(sedRoute&&id!=='special')return {website:true,category:null,verifiedRoute:false};
    const verifiedRoute=(id==='angapradakshinam' && parsed.pathname==='/apd/slot-booking')||(id==='special'&&sedRoute);
    return {website:true,id,category,verifiedRoute};
  }
  Object.assign(flow,{origin,normalize,recognize});
})();
