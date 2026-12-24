(() => {
  const f=globalThis.TTDRecognition;
  const sectionNames=['general details','pilgrim details','passenger details','seva details','darshan details'];
  function headings(root,names){
    const semantic=[...root.querySelectorAll('h1,h2,h3,h4,h5,h6,legend,[role="heading"]')].filter(e=>f.visible(e)&&names.includes(f.normalize(e.textContent)));
    if(semantic.length)return semantic;
    // Some portal components use a styled text element rather than a heading.
    // Match exact visible leaf text only, not surrounding form values or labels.
    return [...root.querySelectorAll('div,span,p,strong,b')].filter(e=>e.childElementCount===0&&!e.closest('label,button,select,[role="combobox"]')&&f.visible(e)&&names.includes(f.normalize(e.textContent)));
  }
  // Only semantic headings with an enclosing group that contains the section's controls.
  function section(root, names) {
    const heading=headings(root,names);
    if(heading.length!==1) return null;
    for(let e=heading[0].parentElement;e&&e!==root.body&&e!==root.documentElement;e=e.parentElement) {
      if(e.querySelector(f.selector)) {
        const other=sectionNames.filter(name=>!names.includes(name)).some(name=>headings(e,[name]).length>0);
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
    const general=g?f.mapControls(g,f.general).filter(x=>x.confidence||x.property!=='gothram'&&(page.id!=='special'||x.property!=='mobileNumber'||x.reason!=='Unresolved')):[];
    const rows=f.rows(p,false,page.id==='special'&&page.verifiedRoute);
    const selection=section(root,['seva details','darshan details']);
    return {...page,status:g&&p?'form':g||p?'partial':'waiting',general,rows,
      provisional:true,selectionSection:!!selection,selection:selection?f.mapControls(selection,f.selection).filter(x=>x.confidence):[]};
  }
  f.detect=detect; f.section=section;
})();


