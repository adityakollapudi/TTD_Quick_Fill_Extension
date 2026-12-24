import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {readPreferences,savePreferences,defaults} from '../ttd-quickfill/storage/storage.js';
import {categories, bookingUrl, referenceUrl} from '../ttd-quickfill/scripts/common.js';
import {dashboard} from '../ttd-quickfill/pages/dashboard.js';
import {settings} from '../ttd-quickfill/pages/settings.js';
import {navigation} from '../ttd-quickfill/components/navigation.js';
const root='ttd-quickfill/';
const manifest=JSON.parse(readFileSync(root+'manifest.json'));
assert.equal(manifest.manifest_version,3);
assert.equal(manifest.version,'1.4.11');
assert.deepEqual(manifest.permissions,['storage','scripting']);
assert.deepEqual(manifest.host_permissions,['https://ttdevasthanams.ap.gov.in/*']);
assert.deepEqual(manifest.content_scripts[0].matches,manifest.host_permissions);
for(const script of manifest.content_scripts[0].js)assert(existsSync(root+script));
assert(existsSync(root+manifest.background.service_worker));
for(const [size,path] of Object.entries(manifest.icons)){
 const data=readFileSync(root+path);
 assert.equal(data.readUInt32BE(16),Number(size));
 assert.equal(data.readUInt32BE(20),Number(size));
 assert.equal(manifest.action.default_icon[size],path);
}
const html=readFileSync(root+manifest.action.default_popup,'utf8');
for(const [,path] of html.matchAll(/(?:src|href)="([^"]+)"/g)) assert(existsSync(root+'popup/'+path));
let store={};
globalThis.chrome={runtime:{getManifest:()=>manifest},storage:{local:{
 async get(){return structuredClone(store)},
 async set(data){store=structuredClone(data)}
}}};
const read=()=>readPreferences(Object.keys(categories));
assert.deepEqual(await read(),defaults);
for(const category of Object.keys(categories)){
 const state={...defaults,category,largerText:true};
 assert(navigation(category).includes('data-route="'+category+'" aria-current="page"'));
 assert(dashboard(category).includes('<h1>'+categories[category]+'</h1>'));
 assert(dashboard(category).includes(bookingUrl));
 for(const label of ['Mobile Number','Email ID','City','State','Country','Pincode','Gothram']) assert(dashboard(category).includes(label));
 await savePreferences(state);assert.deepEqual(await read(),state);
 await savePreferences({...state,rememberCategory:false});
 assert(!('category' in store.preferences)); assert.equal((await read()).category,'pilgrim');
}
assert(settings(defaults).includes(referenceUrl));assert(settings(defaults).includes('1.4.11'));
store.preferences={category:'invalid',largerText:'true'};assert.deepEqual(await read(),defaults);
await savePreferences(defaults);assert.deepEqual(await read(),defaults);
console.log('PASS: manifest, icon dimensions, popup assets, category rendering, fields, settings, URLs and preference storage');
