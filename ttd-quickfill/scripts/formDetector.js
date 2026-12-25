(() => {
  const f=globalThis.TTDRecognition;
  const identities=new WeakMap();let nextIdentity=0;
  function rowIdentity(row){
    return ['name','age','idProofNumber'].map(key=>{
      const element=row.find(x=>x.property===key)?.element;
      if(!element)return '0';
      if(!identities.has(element))identities.set(element,++nextIdentity);
      return String(identities.get(element));
    }).join(':');
  }
  const adapters=globalThis.TTDCategoryAdapters;
  const sectionNames=adapters.sectionNames;
  function headings(root,names){
    const semantic=[...root.querySelectorAll('h1,h2,h3,h4,h5,h6,legend,[role="heading"]')].filter(e=>f.visible(e)&&names.includes(f.normalize(e.textContent)));
    if(semantic.length)return semantic;
    // Some portal components use a styled text element rather than a heading.
    // Match exact visible leaf text only, not surrounding form values or labels.
    return [...root.querySelectorAll('div,span,p,strong,b')].filter(e=>e.childElementCount===0&&!e.closest('label,button,select,[role="combobox"]')&&f.visible(e)&&names.includes(f.normalize(e.textContent)));
  }
  // Only semantic headings with an enclosing group that contains the section's controls.
  function section(root, names, allowShared=false) {
    const heading=headings(root,names);
    if(heading.length!==1) return null;
    for(let e=heading[0].parentElement;e&&e!==root.body&&e!==root.documentElement;e=e.parentElement) {
      if(e.querySelector(f.selector)) {
        const other=sectionNames.filter(name=>!names.includes(name)).some(name=>headings(e,[name]).length>0);
        if(!other)return e;
        if(!allowShared)return null;
        // Arjitha Seva can put both titled sections in one card. Accept a
        // single separate field container after the heading and before the
        // next section heading; never use the entire mixed card.
        let branch=heading[0];
        while(branch.parentElement&&branch.parentElement!==e)branch=branch.parentElement;
        if(branch.parentElement!==e||branch.querySelector(f.selector))return null;
        const candidates=[];
        for(let sibling=branch.nextElementSibling;sibling;sibling=sibling.nextElementSibling){
          if(sectionNames.includes(f.normalize(sibling.textContent))||headings(sibling,sectionNames).length)break;
          if(sibling.matches(f.selector)||sibling.querySelector(f.selector))candidates.push(sibling);
        }
        return candidates.length===1&&!candidates[0].matches(f.selector)?candidates[0]:null;
      }
    }
    return null;
  }
  function ticketSummary(root,category='special',kind='rows'){
    const titles=headings(root,category==='arjitha'?['seva details']:['darshan details']);
    const ticketNames=['no of tickets','number of tickets','ticket count'];
    const pilgrimNames=['no of pilgrims','number of pilgrims','pilgrim count','no of passengers','number of passengers'];
    // A Seva ticket can include several pilgrims (observed Unjal Seva:
    // one ticket, two rows). Only an explicit pilgrim count constrains rows.
    const names=category==='arjitha'?(kind==='tickets'?ticketNames:pilgrimNames):[...ticketNames,...pilgrimNames];
    if(titles.length!==1)return {count:null,ambiguous:titles.length>1,section:null};
    for(let e=titles[0].parentElement;e&&e!==root.body&&e!==root.documentElement;e=e.parentElement){
      if(headings(e,['general details','pilgrim details','passenger details']).length)break;
      const labels=[...e.querySelectorAll('label,span,p,div,dt,strong')].filter(x=>!x.childElementCount&&f.visible(x)&&names.includes(f.normalize(x.textContent)));
      if(!labels.length)continue;
      if(labels.length!==1)return {count:null,ambiguous:true,section:e};
      const label=labels[0];
      // Inspect only the label's own immediate value group, never the whole page.
      const values=[...label.parentElement.children].filter(x=>x!==label&&f.visible(x)&&!x.querySelector(f.selector)&&/^\d{1,2}$/.test(x.textContent.trim()));
      const count=values.length===1?Number(values[0].textContent.trim()):null;
      return {count:count>0?count:null,ambiguous:values.length>1,section:e};
    }
    return {count:null,ambiguous:false,section:null};
  }
  function detect(root,url) {
    const page=f.recognize(url,[...root.querySelectorAll('h1,h2,h3,[role="heading"]')].filter(f.visible).map(e=>e.textContent));
    if(!page.website||!page.category) return {...page,status:page.website?'unsupported':'outside',general:[],rows:[]};
    const adapter=adapters.get(page.id);
    const shared=page.id==='arjitha'&&page.verifiedRoute;
    const g=section(root,adapter.general,shared);
    const p=section(root,adapter.members,shared);
    const a=adapter.applicant.length?section(root,adapter.applicant):null;
    const address=adapter.address.length?section(root,adapter.address):null;
    const general=g?f.mapControls(g,f.general).filter(x=>x.confidence||x.property!=='gothram'&&(!adapter.live||x.property!=='mobileNumber'||x.reason!=='Unresolved')):[];
    const detected=f.detectRows(p,true,adapter.live&&page.verifiedRoute,adapters.planningIds.includes(page.id)?f.member:f.pilgrim);
    const rowTokens=detected.rows.map(rowIdentity);
    const rows=detected.rows.map(row=>row.map(({element,elements,...metadata})=>metadata));
    const tickets=adapter.live&&page.verifiedRoute?ticketSummary(root,page.id):{count:null,ambiguous:false};
    const sevaTickets=shared?ticketSummary(root,page.id,'tickets'):null;
    const issue=tickets.ambiguous?'ticket-count-ambiguous':detected.issue!=='none'?detected.issue:tickets.count!==null&&tickets.count!==rows.length?'ticket-count-mismatch':'none';
    const selection=section(root,adapter.selection);
    const addressFields=[...new Set([g,address].filter(Boolean))].flatMap(e=>f.mapControls(e,f.address).filter(x=>x.confidence||x.reason==='Ambiguous controls'));
    const addressMetadata=Object.keys(f.address).flatMap(property=>{
      const candidates=addressFields.filter(x=>x.property===property);
      return candidates.length>1?[{property,label:f.address[property][0],confidence:0,available:false,reason:'Ambiguous controls'}]:candidates;
    });
    const extra=page.id==='special'?{}:{categoryInfo:{adapterId:page.id,
      applicant:a&&a!==p&&a!==g?f.mapControls(a,f.applicant).filter(x=>x.confidence||x.reason==='Ambiguous controls'):[],
      address:addressMetadata,
      fileControls:Math.min(20,new Set([g,p,a,address].filter(Boolean).flatMap(e=>[...e.querySelectorAll('input[type="file"]')].filter(f.visible))).size)}};
    return {...page,status:g&&p&&issue==='none'?'form':g||p||a||address?'partial':'waiting',general,rows,
      rowInfo:{strategy:detected.strategy,issue,expectedRows:tickets.count,rowTokens,...(shared?{ticketCount:sevaTickets.count}: {})},
      provisional:true,selectionSection:!!selection,selection:selection?f.mapControls(selection,f.selection).filter(x=>x.confidence):[],...extra};
  }
  f.detect=detect; f.section=section; f.ticketSummary=ticketSummary;
})();


