(() => {
  const f=globalThis.TTDRecognition;
  function detectRows(container,includeElement=false,allowPartialSingle=false,dictionary=f.pilgrim) {
    const result=(rows=[],strategy='none',issue='none')=>({rows,strategy,issue});
    if(!container)return result([], 'none','no-rows');
    const controls=[...container.querySelectorAll(f.selector)].filter(e=>f.visible(e)&&f.safeControl(e));
    if(!controls.length)return result([], 'none','no-rows');
    const complete=row=>Object.keys(f.pilgrim).every(key=>row.some(x=>x.property===key&&x.confidence>=80));
    const anchored=row=>['name','age','idProofNumber'].every(key=>row.some(x=>x.property===key&&x.confidence>=80))&&!row.some(x=>x.reason==='Ambiguous controls');
    const logicalCount=group=>group.filter(e=>!(e.type==='radio'&&e.name)||group.find(x=>x.type==='radio'&&x.name===e.name&&x.form===e.form)===e).length;
    const bounded=(row,count)=>complete(row)||allowPartialSingle&&count>=3&&count<=5&&anchored(row);
    const map=(root,header=()=>null,subset=null)=>f.mapControls(root,dictionary,header,includeElement,subset);
    const within=root=>controls.filter(e=>root.contains(e));
    const partition=(groups,strategy,header=()=>()=>null)=>{
      if(groups.length>6)return result([],strategy,'row-limit');
      const coverage=groups.map(within);
      if(!groups.length||controls.some(e=>coverage.filter(group=>group.includes(e)).length!==1))
        return result([],strategy,'ambiguous');
      const rows=groups.map((group,i)=>map(group,header(group),coverage[i]));
      if(!rows.every((row,i)=>bounded(row,logicalCount(coverage[i]))))return result([],strategy,'ambiguous');
      const indices=coverage.map(group=>[...new Set(group.map(e=>f.indexedIdentity(e)?.index).filter(i=>i!==undefined))]);
      if(indices.some(x=>x.length>1)||new Set(indices.flat()).size!==indices.flat().length)
        return result([],strategy,'ambiguous');
      return result(rows,strategy);
    };
    if(controls.some(e=>f.indexedIdentity(e)?.conflict))return result([], 'indexed','ambiguous');
    // Native table rows and explicit groups take precedence over inferred wrappers.
    const tables=[...container.querySelectorAll('table')].filter(t=>f.visible(t)&&within(t).length);
    if(tables.length){
      if(tables.some(t=>[...t.querySelectorAll('th,td')].some(c=>c.colSpan>1||c.rowSpan>1)))return result([], 'table','ambiguous');
      const groups=tables.flatMap(t=>[...t.querySelectorAll('tbody tr')].filter(row=>f.visible(row)&&within(row).length));
      return partition(groups,'table',row=>{
        const table=row.closest('table');
        const headers=[...table.querySelectorAll('thead tr:last-child th')];
        const cols=headers.length?headers:[...table.querySelectorAll('tr:first-child th')];
        return e=>cols[e.closest('td')?.cellIndex]?.textContent;
      });
    }
    const groups=[...container.querySelectorAll('fieldset,[role="group"],[data-passenger-row]')].filter(e=>
      f.visible(e)&&within(e).length&&(e.hasAttribute('data-passenger-row')||
      (dictionary===f.pilgrim?/^(?:pilgrim|passenger)\s*\d+$/i:/^(?:pilgrim|passenger|member|volunteer)\s*\d+$/i).test((e.querySelector('legend')?.textContent||e.getAttribute('aria-label')||'').trim())));
    if(groups.length)return partition(groups.filter(e=>!groups.some(other=>other!==e&&e.contains(other))),'group');
    // An explicit numeric collection index is independent of field placement.
    const identified=controls.map(e=>f.indexedIdentity(e));
    if(identified.every(Boolean)){
      const buckets=new Map();
      controls.forEach((e,i)=>{const index=identified[i].index;if(!buckets.has(index))buckets.set(index,[]);buckets.get(index).push(e);});
      const indexes=[...buckets.keys()];
      if(indexes.length>6)return result([], 'indexed','row-limit');
      if(![0,1].includes(indexes[0])||indexes.some((n,i)=>n!==indexes[0]+i))return result([], 'indexed','ambiguous');
      const rows=[...buckets.values()].map(group=>map(container,()=>null,group));
      return rows.every(complete)?result(rows,'indexed'):result([], 'indexed','ambiguous');
    }
    // Ordinary div-based rows: only accept independent, disjoint wrappers with
    // all five semantic fields. Never pair repeated fields using DOM order.
    const wrappers=[];
    for(const control of controls){
      for(let e=control.parentElement;e&&e!==container;e=e.parentElement){
        const subset=within(e);
        const count=logicalCount(subset);
        if(count<5)continue;
        if(count>5)break;
        if(bounded(map(e,()=>null,subset),count)){if(!wrappers.includes(e))wrappers.push(e);break;}
      }
    }
    if(wrappers.length>1)return partition(wrappers,'structure');
    const single=map(container,()=>null,controls);
    const count=logicalCount(controls);
    if(count===5&&complete(single)&&new Set(identified.filter(Boolean).map(x=>x.index)).size<=1)return result([single],'single');
    return allowPartialSingle&&anchored(single)&&count>=3&&count<=5&&
      new Set(identified.filter(Boolean).map(x=>x.index)).size<=1&&!single.some(x=>x.reason==='Ambiguous controls')?
      result([single],'single'):result([], 'none','ambiguous');
  }
  f.detectRows=detectRows;
  f.rows=(...args)=>detectRows(...args).rows;
})();
