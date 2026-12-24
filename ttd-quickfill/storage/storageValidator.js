import {validate,limit,generalFields,pilgrimFields} from '../scripts/validation.js';
import {planningIds,validCategoryProfile} from '../scripts/categoryProfiles.js';
export const schemaVersion=1;
export const emptyBooking=()=>({version:schemaVersion,pilgrims:[],generalDetails:null});
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&[Object.prototype,null].includes(Object.getPrototypeOf(x));
const exact=(x,keys)=>plain(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const stamp=x=>typeof x==='string'&&x.length<=30&&Number.isFinite(Date.parse(x));
const uid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x);
export const documentKey=p=>p.idProofType+':'+p.idProofNumber.replace(/\s/g,'').toUpperCase();
function fieldsValid(kind,record,keys){
  if(!keys.every(k=>k==='age'?Number.isInteger(record[k]):typeof record[k]==='string'&&record[k].length<=150))return false;
  return Object.keys(validate(kind,record).errors).length===0;
}
export function validBooking(data){
  if(!plain(data)||!((data.version===1&&exact(data,['version','pilgrims','generalDetails']))||(data.version===2&&exact(data,['version','pilgrims','generalDetails','categoryProfiles'])))||!Array.isArray(data.pilgrims)||data.pilgrims.length>limit)return false;
  const g=Object.keys(generalFields),p=Object.keys(pilgrimFields),ids=new Set(),docs=new Set();
  if(data.generalDetails!==null&&(!exact(data.generalDetails,g)||!fieldsValid('general',data.generalDetails,g)))return false;
  for(const record of data.pilgrims){
    if(!exact(record,[...p,'id','createdAt','updatedAt'])||!fieldsValid('pilgrim',record,p)||!uid(record.id)||!stamp(record.createdAt)||!stamp(record.updatedAt))return false;
    const key=documentKey(record);
    if(ids.has(record.id)||docs.has(key))return false;
    ids.add(record.id);docs.add(key);
  }
  return data.version===1||plain(data.categoryProfiles)&&Object.entries(data.categoryProfiles).every(([id,plan])=>planningIds.includes(id)&&validCategoryProfile(id,plan,data.pilgrims));
}
// Preserve v1 until the user saves a category profile; v2 is explicitly validated.
export function decodeBooking(raw){
  if(raw===undefined)return emptyBooking();
  if(!validBooking(raw))throw new Error('STORAGE_SCHEMA_INVALID');
  return structuredClone(raw);
}
