(() => {
  const f=globalThis.TTDRecognition;
  // Only semantic headings with an enclosing group that contains the section's controls.
  function section(root, names) {
    const heading=[...root.querySelectorAll('h1,h2,h3,h4,h5,h6,legend,[role="heading"]')].filter(e=>f.visible(e)&&names.includes(f.normalize(e.textContent)));
    if(heading.length!==1) return null;
    for(let e=heading[0].parentElement;e&&e!==root.body&&e!==root.documentElement;e=e.parentElement) {
      if(e.querySelector(f.selector)) {
        const other=[...e.querySelectorAll('h1,h2,h3,h4,h5,h6,legend,[role="heading"]')]
          .some(h=>f.visible(h)&&['general details','pilgrim details','passenger details','seva details'].includes(f.normalize(h.textContent))&&!names.includes(f.normalize(h.textContent)));
        return other?null:e;
      }
    }
    return null;
  }
  function detect(root,url) {
    const page=f.recognize(url,[...root.querySelectorAll('h1,h2,h3,[role="heading"]')].filter(f.visible).map(e=>e.textContent));
    if(!page.website||!page.category) return {...page,status:page.website?'unsupported':'outside',general:[],rows:[]};
    const g=section(root,['general details']);
    const p=section(root,['pilgrim details','passenger details']);
    const general=g?f.mapControls(g,f.general).filter(x=>x.property!=='gothram'||x.confidence):[];
    const rows=f.rows(p);
    const selection=section(root,['seva details']);
    return {...page,status:g&&p?'form':g||p?'partial':'waiting',general,rows,
      provisional:true,selectionSection:!!selection,selection:selection?f.mapControls(selection,f.selection).filter(x=>x.confidence):[]};
  }
  f.detect=detect; f.section=section;
})();


