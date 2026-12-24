(() => {
  const f=globalThis.TTDRecognition;
  function rows(container,includeElement=false,allowPartialSingle=false) {
    if(!container) return [];
    // Native tables have stable row boundaries and column headers.
    const tables=[...container.querySelectorAll('table')].filter(t=>f.visible(t));
    const output=[];
    for(const table of tables) {
      const headers=[...table.querySelectorAll('thead tr:last-child th')];
      const fallback=[...table.querySelectorAll('tr:first-child th')];
      const cols=headers.length?headers:fallback;
      for(const row of table.querySelectorAll('tbody tr')) {
        if(!row.querySelector(f.selector)||!f.visible(row)) continue;
        const report=f.mapControls(row,f.pilgrim,e=>cols[e.closest('td')?.cellIndex]?.textContent,includeElement);
        if(report.some(x=>x.confidence)) output.push(report);
      }
    }
    if(output.length) return output;
    if(tables.length) return []; // Do not guess across an unrecognized table.
    // Repeated explicit passenger groups only. Never infer order by zipping fields.
    const groups=[...container.querySelectorAll('fieldset,[role="group"],[data-passenger-row]')].filter(e=>
      f.visible(e)&&e.querySelector(f.selector)&&
      /^(?:pilgrim|passenger)\s*\d+$/i.test((e.querySelector('legend')?.textContent||e.getAttribute('aria-label')||'').trim()) ||
      e.hasAttribute('data-passenger-row')&&f.visible(e)&&!!e.querySelector(f.selector));
    const leaves=groups.filter(e=>!groups.some(other=>other!==e&&e.contains(other)));
    if(leaves.length)return leaves.map(e=>f.mapControls(e,f.pilgrim,()=>null,includeElement));
    // A one-pilgrim form may expose five fields directly inside Pilgrim Details,
    // without a table, numbered legend or row wrapper. Only accept a complete,
    // unambiguous semantic mapping; never split a flat multi-passenger form.
    const single=f.mapControls(container,f.pilgrim,()=>null,includeElement);
    if(single.length===Object.keys(f.pilgrim).length&&single.every(x=>x.confidence>=80))return [single];
    // SED only: a flat form with three independently identified identity inputs
    // and no duplicate controls can support a partial single row. Never zip
    // repeated fields or infer multiple rows by their DOM order.
    const controls=[...container.querySelectorAll(f.selector)].filter(e=>f.visible(e)&&f.safeControl(e));
    const anchored=['name','age','idProofNumber'].every(key=>single.some(x=>x.property===key&&x.confidence>=80));
    return allowPartialSingle&&anchored&&controls.length>=3&&controls.length<=5&&!single.some(x=>x.reason==='Ambiguous controls')?[single]:[];
  }
  f.rows=rows;
})();

