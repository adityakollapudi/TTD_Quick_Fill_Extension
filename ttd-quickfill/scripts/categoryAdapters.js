// Category contracts describe recognition candidates and local preparation only.
// No category may become writable merely because headings or fields match.
(()=>{
 const defaults={general:['general details'],address:[],members:['pilgrim details','passenger details'],applicant:[],selection:['seva details','darshan details'],role:null,group:false};
 const make=(id,label,heading,options={})=>Object.freeze({...defaults,id,label,heading,...options,live:['special','arjitha'].includes(id)});
 const adapters=Object.freeze({
  special:make('special','Special Entry Darshan',/^(?:300 )?special entry darshan(?: 300)?(?: availability)?$/),
  srivani:make('srivani','Srivani Trust Darshan',/^srivani(?: trust)?(?: darshan)?(?: booking| availability)?$/,{role:'Primary applicant',applicant:['applicant details','donor details','primary applicant details'],general:['general details','contact details'],address:['address details'],members:['pilgrim details','passenger details','devotee details']}),
  srivari:make('srivari','Srivari Seva',/^srivari seva(?: booking| availability| registration)?$/,{role:'Seva applicant',applicant:['applicant details','volunteer details'],general:['general details','contact details'],address:['address details'],members:['pilgrim details','passenger details','member details']}),
  group:make('group','Group Seva',/^group seva(?: booking| availability| registration)?$/,{role:'Group coordinator',group:true,applicant:['group leader details','group coordinator details','applicant details'],general:['general details','group details','contact details'],address:['address details'],members:['group member details','group members','member details','pilgrim details','passenger details']}),
  angapradakshinam:make('angapradakshinam','Angapradakshinam',/^angapradakshinam$/),
  arjitha:make('arjitha','Arjitha Seva',/^(?:arjitha|arjita) seva(?: booking| availability)?$/),
  senior:make('senior','Senior Citizen Darshan',/^senior citizen(?: darshan)?$/)
 });
 const planningIds=Object.freeze(['srivani','srivari','group']);
 const get=id=>Object.hasOwn(adapters,id)?adapters[id]:null;
 const sectionNames=Object.freeze([...new Set(Object.values(adapters).flatMap(x=>[...x.general,...x.address,...x.members,...x.applicant,...x.selection]))]);
 globalThis.TTDCategoryAdapters=Object.freeze({adapters,planningIds,get,sectionNames});
})();
