// Shared namespace in the isolated content-script world.
(() => {
  const flow = globalThis.TTDRecognition ??= {};
  const origin = 'https://ttdevasthanams.ap.gov.in';
  const normalize = s => String(s ?? '').replace(/([a-z])([A-Z])/g,'$1 $2')
    .toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  const categories = [
    ['angapradakshinam','Angapradakshinam',/^angapradakshinam$/],
    ['special','Special Entry Darshan',/^(?:300 )?special entry darshan(?: 300)?$/],
    ['srivani','Srivani Trust Darshan',/^srivani(?: trust)?(?: darshan)?$/],
    ['srivari','Srivari Seva',/^srivari seva$/],
    ['group','Group Seva',/^group seva$/],
    ['arjitha','Arjitha Seva',/^(?:arjitha|arjita) seva$/],
    ['senior','Senior Citizen Darshan',/^senior citizen(?: darshan)?$/]
  ];
  function recognize(url, headings) {
    let parsed;
    try {parsed=new URL(url);} catch {return {website:false,category:null};}
    if(parsed.origin!==origin) return {website:false,category:null};
    const names=headings.map(normalize);
    const matches=categories.filter(entry=>names.some(name=>entry[2].test(name)));
    if(matches.length!==1) return {website:true,category:null,verifiedRoute:false};
    const [id,category]=matches[0];
    const verifiedRoute=id==='angapradakshinam' && parsed.pathname==='/apd/slot-booking';
    return {website:true,id,category,verifiedRoute};
  }
  Object.assign(flow,{origin,normalize,recognize});
})();
