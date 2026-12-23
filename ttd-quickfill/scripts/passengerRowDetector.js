(() => {
  const f=globalThis.TTDRecognition;
  function rows(container,includeElement=false) {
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
    // Repeated explicit passenger groups only. Never infer order by zipping fields.
    const groups=[...container.querySelectorAll('fieldset,[role="group"],[data-passenger-row]')].filter(e=>
      f.visible(e)&&e.querySelector(f.selector)&&
      /^(?:pilgrim|passenger)\s*\d+$/i.test((e.querySelector('legend')?.textContent||e.getAttribute('aria-label')||'').trim()) ||
      e.hasAttribute('data-passenger-row')&&f.visible(e)&&!!e.querySelector(f.selector));
    const leaves=groups.filter(e=>!groups.some(other=>other!==e&&e.contains(other)));
    return leaves.map(e=>f.mapControls(e,f.pilgrim,()=>null,includeElement));
  }
  f.rows=rows;
})();

