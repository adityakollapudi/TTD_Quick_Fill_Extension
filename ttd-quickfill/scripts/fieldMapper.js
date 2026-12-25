(() => {
  const f=globalThis.TTDRecognition;
  const general = {
    mobileNumber:['mobile number','mobile no','mobile number with country code','mobile'],
    email:['email address','email id','email'], country:['country'],state:['state'],city:['city'],
    pincode:['pincode','pin code','postal code'],gothram:['gothram','gotram']
  };
  const selection={ticketCount:['number of tickets','no of tickets','ticket count','number of pilgrims'], bookingDate:['date','seva date','darshan date'], slot:['time slot','slot','seva time'], seva:['seva','seva name','seva type']};
  const pilgrim={name:['name','pilgrim name','name as per id','name as per photo id'],
    age:['age','pilgrim age'],gender:['gender','pilgrim gender'],idProofType:['photo id proof','id proof type','photo id type','id proof','identity proof type'],
    idProofNumber:['photo id number','photo id proof number','id proof number','id number','photo id no','id proof no','identity proof number']};
  // Provisional category-specific dictionaries: never used by SED's live writer.
  const applicant={...pilgrim,name:[...pilgrim.name,'applicant name','donor name','volunteer name','group leader name','group coordinator name'],age:[...pilgrim.age,'applicant age'],gender:[...pilgrim.gender,'applicant gender']};
  const member={...pilgrim,name:[...pilgrim.name,'member name','volunteer name','devotee name'],age:[...pilgrim.age,'member age'],gender:[...pilgrim.gender,'member gender']};
  const address={address:['address','address line 1','street address','residential address'],addressLine2:['address line 2'],district:['district']};
  // Explicit collection/index/property names only. Never infer a pilgrim index
  // from a bare numeric ID or from the order of repeated field labels.
  function indexedIdentity(e){
    const identities=[];
    for(const attr of ['name','formcontrolname','id']){
      const raw=e.getAttribute?.(attr)||'';
      const match=/^(?:pilgrims?|passengers?|pilgrimDetails|passengerDetails)(?:\[(\d+)\](?:[._-]([a-z][a-z0-9_-]*)|\[([a-z][a-z0-9_-]*)\])|[._-](\d+)[._-]([a-z][a-z0-9_-]*))$/i.exec(raw);
      if(!match)continue;
      const index=Number(match[1]??match[4]),token=f.normalize(match[2]??match[3]??match[5]);
      const properties=Object.entries(pilgrim).filter(([key,aliases])=>aliases.includes(token)||f.normalize(key)===token);
      if(properties.length!==1||!Number.isSafeInteger(index)||index<0||index>99)return {conflict:true};
      identities.push({index,property:properties[0][0]});
    }
    if(!identities.length)return null;
    return identities.every(x=>x.index===identities[0].index&&x.property===identities[0].property)?identities[0]:{conflict:true};
  }
  const selector='input,select,textarea,[role="combobox"],[role="radio"],[role="checkbox"]';
  function visible(e) {
    return !e.closest('[hidden],[aria-hidden="true"]') &&
      e.getClientRects().length>0 && getComputedStyle(e).visibility!=='hidden';
  }
  function safeControl(e) {
    const type=e.getAttribute('type')?.toLowerCase()||'';
    if(['password','hidden','submit','button','reset','file','image'].includes(type)) return false;
    const name=e.getAttribute('name'),label=e.getAttribute('label'),autocomplete=e.getAttribute('autocomplete');
    // Observed on the actual SED form: these two ordinary address inputs have
    // autocomplete="password". Never exempt an actual password input or any
    // other field, origin or route from the sensitive-control filter.
    const addressHint=type==='text'&&autocomplete==='password'&&e.matches('input.floating-input')&&
      ((name==='state'&&label==='State')||(name==='country'&&label==='Country'))&&
      globalThis.TTDMessages?.liveRoute(e.ownerDocument?.location?.href);
    const metadata=[name,e.id,addressHint?'':autocomplete,e.getAttribute('aria-label'),e.getAttribute('placeholder'),label,
      ...Array.from(e.labels||[],label=>label.textContent)].map(f.normalize).join(' ');
    return !/\b(password|passcode|otp|captcha|card number|credit card|debit card|cvv|payment|verification code|one time code)\b/.test(metadata);
  }
  function labelText(node) {
    if(!node)return '';
    if(node.nodeType===3)return node.textContent;
    if(node.nodeType!==1||node.matches(selector))return '';
    return Array.from(node.childNodes,labelText).join(' ');
  }
  function localLabels(e,container,dictionary) {
    // Floating/styled labels often are siblings rather than native labels.
    // Only inspect a small wrapper inside this section with exactly one control.
    const known=new Set(Object.values(dictionary).flat());
    for(let parent=e.parentElement,depth=0;parent&&parent!==container&&depth<4;parent=parent.parentElement,depth++) {
      const controls=[...parent.querySelectorAll(selector)].filter(x=>visible(x)&&safeControl(x));
      if(controls.length!==1||controls[0]!==e)break;
      const labels=[...parent.querySelectorAll('label,mat-label,span,div,p')].filter(node=>
        !node.contains(e)&&!node.closest(selector+',button,[role="option"],[role="listbox"]')&&visible(node)&&
        !node.querySelector(selector+',button,[role="option"],[role="listbox"]')&&known.has(f.normalize(labelText(node))));
      const unique=[...new Set(labels.map(node=>f.normalize(labelText(node))))];
      if(unique.length)return unique;
    }
    return [];
  }
  function signals(e,header,container,dictionary) {
    const linked=(e.getAttribute('aria-labelledby')||'').split(/\s+/).filter(Boolean)
      .map(id=>labelText(e.ownerDocument.getElementById(id))).join(' ');
    // Angular Material-style field wrapper: use only an explicit label in a
    // wrapper containing exactly one visible control, never nearby arbitrary text.
    const wrapper=e.closest('mat-form-field');
    const labels=wrapper?[...wrapper.querySelectorAll('mat-label')]:[];
    const wrapperLabel=labels.length===1&&[...wrapper.querySelectorAll(selector)].filter(visible).length===1?labelText(labels[0]):'';
    const indexed=dictionary===pilgrim||dictionary===member?indexedIdentity(e):null;
    return [
      [Array.from(e.labels||[],labelText).join(' '),100],
      [linked,100],[wrapperLabel,96],[e.getAttribute('aria-label'),96],[header,94],
      [e.matches('input.floating-input')&&globalThis.TTDMessages?.liveRoute(e.ownerDocument?.location?.href)?e.getAttribute('label'):'',96],
      ...localLabels(e,container,dictionary).map(label=>[label,94]),
      [indexed&&!indexed.conflict?pilgrim[indexed.property][0]:'',85],
      [e.getAttribute('name'),85],[e.getAttribute('formcontrolname'),85],[e.id,82],[e.getAttribute('placeholder'),82]
    ];
  }
  function match(signals, dictionary) {
    const scores=new Map();
    for(const [raw,score] of signals) {
      const signal=f.normalize(raw).replace(/\s+\d+$/,'');
      for(const [property,aliases] of Object.entries(dictionary)) {
        if(aliases.includes(signal)) scores.set(property,Math.max(scores.get(property)||0,score));
      }
    }
    const ranked=[...scores].sort((a,b)=>b[1]-a[1]);
    if(!ranked.length || ranked[0][1]<80 || ranked.length>1) return null;
    return {property:ranked[0][0],confidence:ranked[0][1]};
  }
  function mapControls(container,dictionary,headerFor=()=>null,includeElement=false,selectedControls=null) {
    const matches=[];
    for(const e of selectedControls??container.querySelectorAll(selector)) {
      if(!visible(e)||!safeControl(e)) continue;
      if((dictionary===pilgrim||dictionary===member)&&indexedIdentity(e)?.conflict)continue;
      const mapped=match(signals(e,headerFor(e),container,dictionary),dictionary);
      if(!mapped) continue;
      const role=e.getAttribute('role');
      const type=e.tagName==='SELECT'?'select':['combobox','radio','checkbox'].includes(role)?role:(e.tagName==='INPUT'?'input:'+e.type:e.tagName.toLowerCase());
      if(!['select','textarea','combobox','radio','checkbox','input:text','input:tel','input:email','input:number','input:radio','input:checkbox','input:date','input:search','input:time','input:url'].includes(type))continue;
      matches.push({...mapped,label:dictionary[mapped.property][0],type,
        required:e.required===true||e.getAttribute('aria-required')==='true',
        available:!e.matches(':disabled,[aria-disabled="true"],[readonly]'),element:e});
    }
    return Object.keys(dictionary).map(property=>{
      const candidates=matches.filter(x=>x.property===property);
      if(candidates.length===1) {const {element,...report}=candidates[0];return includeElement?candidates[0]:report;}
      const group=candidates.length>1 && candidates.every(x=>x.type==='input:radio' && x.element.name && x.element.name===candidates[0].element.name);
      if(group){const {element,...report}=candidates[0];return {...report,available:candidates.some(x=>x.available),...(includeElement?{element,elements:candidates.map(x=>x.element)}:{})};}
      return {property,label:dictionary[property][0],confidence:0,available:false,reason:candidates.length?'Ambiguous controls':'Unresolved'};
    });
  }
  Object.assign(f,{general,pilgrim,applicant,member,address,selection,selector,visible,safeControl,match,mapControls,indexedIdentity});
})();
