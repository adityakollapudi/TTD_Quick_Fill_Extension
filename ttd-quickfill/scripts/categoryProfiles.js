import './categoryAdapters.js';
import {generalFields,validate,limit} from './validation.js';
const adapters=globalThis.TTDCategoryAdapters;
export const planningIds=adapters.planningIds;
export const categoryAdapter=id=>planningIds.includes(id)?adapters.get(id):null;
export const defaultCategoryProfile=()=>({applicantId:null,memberIds:[],contact:null,address:'',documentReady:false,photoReady:false});
export const categoryProfile=(booking,id)=>booking?.categoryProfiles?.[id]??null;
const exact=(x,keys)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
export function validCategoryProfile(id,plan,pilgrims){
 const adapter=categoryAdapter(id),ids=new Set(pilgrims.map(p=>p.id));
 if(!adapter||!exact(plan,Object.keys(defaultCategoryProfile()))||
   !(plan.applicantId===null||ids.has(plan.applicantId))||
   !Array.isArray(plan.memberIds)||plan.memberIds.length>=limit||new Set(plan.memberIds).size!==plan.memberIds.length||
   plan.memberIds.some(x=>!ids.has(x)||x===plan.applicantId)||(!adapter.group&&plan.memberIds.length)||
   typeof plan.address!=='string'||plan.address.length>250||/[\u0000-\u001f\u007f]/.test(plan.address)||
   typeof plan.documentReady!=='boolean'||typeof plan.photoReady!=='boolean')return false;
 return plan.contact===null||exact(plan.contact,Object.keys(generalFields))&&Object.values(plan.contact).every(x=>typeof x==='string'&&x.length<=150)&&!Object.keys(validate('general',plan.contact).errors).length;
}
export function categoryReadiness(booking,id){
 const adapter=categoryAdapter(id);if(!adapter)return [];
 const plan=categoryProfile(booking,id)??defaultCategoryProfile(),contact=plan.contact??booking?.generalDetails;
 return [{label:adapter.role,ready:!!plan.applicantId},
  ...(adapter.group?[{label:'At least one additional group member',ready:plan.memberIds.length>0}]:[]),
  {label:'Contact details',ready:!!contact},
  {label:'Gothram (if needed)',ready:!!contact?.gothram,optional:true},
  {label:'Address (if needed)',ready:!!plan.address,optional:true},
  {label:'Document ready for manual selection',ready:plan.documentReady,optional:true},
  {label:'Photo ready for manual selection',ready:plan.photoReady,optional:true}];
}
