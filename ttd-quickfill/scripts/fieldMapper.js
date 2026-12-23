(() => {
  const f=globalThis.TTDRecognition;
  const general = {
    mobileNumber:['mobile number','mobile no','mobile number with country code','mobile'],
    email:['email address','email id','email'], country:['country'],state:['state'],city:['city'],
    pincode:['pincode','pin code','postal code'],gothram:['gothram','gotram']
  };
  const selection={ticketCount:['number of tickets','no of tickets','ticket count','number of pilgrims'], bookingDate:['date','seva date','darshan date'], slot:['time slot','slot','seva time'], seva:['seva','seva name','seva type']};
  const pilgrim={name:['name','pilgrim name','name as per id','name as per photo id'],
    age:['age'],gender:['gender'],idProofType:['photo id proof','id proof type','photo id type','id proof'],
    idProofNumber:['photo id number','photo id proof number','id proof number','id number']};
  const selector='input,select,textarea,[role="combobox"],[role="radio"],[role="checkbox"]';
  function visible(e) {
    return !e.closest('[hidden],[aria-hidden="true"]') &&
      e.getClientRects().length>0 && getComputedStyle(e).visibility!=='hidden';
  }
  function safeControl(e) {
    const type=e.getAttribute('type')?.toLowerCase()||'';
    if(['password','hidden','submit','button','reset','file','image'].includes(type)) return false;
    const metadata=[e.getAttribute('name'),e.id,e.getAttribute('autocomplete'),e.getAttribute('aria-label'),e.getAttribute('placeholder'),
      ...Array.from(e.labels||[],label=>label.textContent)].map(f.normalize).join(' ');
    return !/\b(password|passcode|otp|captcha|card number|credit card|debit card|cvv|payment|verification code|one time code)\b/.test(metadata);
  }
  function labelText(node) {
    if(!node)return '';
    if(node.nodeType===3)return node.textContent;
    if(node.nodeType!==1||node.matches(selector))return '';
    return Array.from(node.childNodes,labelText).join(' ');
  }
  function signals(e,header) {
    const linked=(e.getAttribute('aria-labelledby')||'').split(/\s+/).filter(Boolean)
      .map(id=>labelText(e.ownerDocument.getElementById(id))).join(' ');
    return [
      [Array.from(e.labels||[],labelText).join(' '),100],
      [linked,100],[e.getAttribute('aria-label'),96],[header,94],
      [e.getAttribute('name'),85],[e.id,82],[e.getAttribute('placeholder'),65]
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
  function mapControls(container,dictionary,headerFor=()=>null,includeElement=false) {
    const matches=[];
    for(const e of container.querySelectorAll(selector)) {
      if(!visible(e)||!safeControl(e)) continue;
      const mapped=match(signals(e,headerFor(e)),dictionary);
      if(!mapped) continue;
      matches.push({...mapped,label:dictionary[mapped.property][0],type:e.getAttribute('role')|| (e.tagName==='INPUT'?'input:'+e.type:e.tagName.toLowerCase()),
        required:e.required===true||e.getAttribute('aria-required')==='true',
        available:!e.matches(':disabled,[aria-disabled="true"],[readonly]'),element:e});
    }
    return Object.keys(dictionary).map(property=>{
      const candidates=matches.filter(x=>x.property===property);
      if(candidates.length===1) {const {element,...report}=candidates[0];return includeElement?candidates[0]:report;}
      const group=candidates.length>1 && candidates.every(x=>x.type==='input:radio' && x.element.name && x.element.name===candidates[0].element.name);
      if(group){const {element,...report}=candidates[0];return {...report,available:candidates.some(x=>x.available)};}
      return {property,label:dictionary[property][0],confidence:0,available:false,reason:candidates.length?'Ambiguous controls':'Unresolved'};
    });
  }
  Object.assign(f,{general,pilgrim,selection,selector,visible,safeControl,match,mapControls});
})();


