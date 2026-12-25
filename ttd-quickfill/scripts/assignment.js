// Ephemeral, explicitly selected profile IDs. Never persist assignments or infer identity.
export function emptyAssignment(rows){return Array.from({length:Number.isInteger(rows)&&rows>=1&&rows<=6?rows:0},()=>null);}
export function validAssignment(ids,pilgrims,rows){
 return Array.isArray(ids)&&Number.isInteger(rows)&&ids.length===rows&&rows>=1&&rows<=6&&new Set(ids).size===rows&&Array.from(ids).every(id=>typeof id==='string'&&pilgrims.some(p=>p.id===id));
}
export function selectProfile(ids,row,id,pilgrims){
 if(!Number.isInteger(row)||row<0||row>=ids.length||id!==null&&!pilgrims.some(p=>p.id===id)||id!==null&&ids.some((x,i)=>i!==row&&x===id))return [...ids];
 return ids.map((old,i)=>i===row?id:old);
}
export function toggleProfile(ids,id,checked,pilgrims){
 if(!pilgrims.some(p=>p.id===id))return [...ids];
 if(!checked)return ids.map(x=>x===id?null:x);
 if(ids.includes(id))return [...ids];
 return selectProfile(ids,ids.indexOf(null),id,pilgrims);
}
export function moveProfile(ids,row,delta){
 const next=row+delta;if(!Number.isInteger(row)||![-1,1].includes(delta)||row<0||row>=ids.length||next<0||next>=ids.length)return [...ids];
 const out=[...ids];[out[row],out[next]]=[out[next],out[row]];return out;
}
export function assignedProfiles(ids,pilgrims,rows){
 return validAssignment(ids,pilgrims,rows)?ids.map(id=>pilgrims.find(p=>p.id===id)):null;
}
