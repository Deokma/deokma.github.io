export const statuses=['wishlist','installed','playing','completed'] as const;
export type Status=typeof statuses[number];
export type Entry={id:string;status:Status;notes:string;updated:string};
const DB='pocketlibrary-personal';
const STORE='entries';
const MAX=100000;
export const labels:Record<Status,string>={wishlist:'Wishlist',installed:'Installed',playing:'Playing',completed:'Completed'};
let connection:Promise<IDBDatabase>|undefined;
function openDB(){
  if(!connection)connection=new Promise<IDBDatabase>((resolve,reject)=>{
    const req=indexedDB.open(DB,1);
    req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE,{keyPath:'id'});};
    req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>{db.close();connection=undefined;};resolve(db);};
    req.onerror=()=>{connection=undefined;reject(req.error);};
  });
  return connection;
}
async function write(action:(store:IDBObjectStore)=>void){
  const db=await openDB();
  await new Promise<void>((resolve,reject)=>{
    const tx=db.transaction(STORE,'readwrite');
    tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||new Error('Transaction aborted'));
    try{action(tx.objectStore(STORE));}catch(e){tx.abort();reject(e);}
  });
  window.dispatchEvent(new Event('pocketlibrary-change'));
}
export async function getEntries():Promise<Entry[]>{
  const db=await openDB();
  return new Promise((resolve,reject)=>{
    const req=db.transaction(STORE,'readonly').objectStore(STORE).getAll();
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
}
export async function setEntry(id:string,status:Status,notes:string){
  const entry={id,status,notes:notes.slice(0,4000),updated:new Date().toISOString()};
  await write(s=>{s.put(entry);});
}
export async function removeEntry(id:string){await write(s=>{s.delete(id);});}
export function getFavorites():string[]{
  try{const value=JSON.parse(localStorage.getItem('pocketlibrary-v1')||'{}').favorites;return Array.isArray(value)?value.filter((v:unknown)=>typeof v==='string'):[];}catch{return [];}
}
export function replaceFavorites(ids:string[]){
  const old=JSON.parse(localStorage.getItem('pocketlibrary-v1')||'{}');
  localStorage.setItem('pocketlibrary-v1',JSON.stringify({...old,favorites:ids}));
}
const idPattern=/^(pm-[a-z0-9][a-z0-9._-]*\.zip|wd-q[1-9][0-9]*-q[1-9][0-9]*|(?:ob|sv|gh)-[a-z0-9-]+)$/;
export async function importLibrary(text:string){
  if(text.length>20*1024*1024)throw new Error('Backup too large');
  const input=JSON.parse(text);
  if(input?.schema!==1||!Array.isArray(input.entries)||!Array.isArray(input.favorites)||input.entries.length>MAX||input.favorites.length>MAX)throw new Error('Invalid backup format');
  const entries:Entry[]=input.entries.map((e:Entry)=>{
    if(!e||typeof e.id!=='string'||!idPattern.test(e.id)||!statuses.includes(e.status)||typeof e.notes!=='string'||e.notes.length>4000||typeof e.updated!=='string'||!Number.isFinite(Date.parse(e.updated)))throw new Error('Invalid library entry');
    return {id:e.id,status:e.status,notes:e.notes,updated:e.updated};
  });
  if(input.favorites.some((id:unknown)=>typeof id!=='string'||!idPattern.test(id)))throw new Error('Invalid favorite');
  const old=await getEntries();
  const merged=new Map(old.map(e=>[e.id,e]));
  for(const e of entries){const existing=merged.get(e.id);if(!existing||Date.parse(e.updated)>=Date.parse(existing.updated))merged.set(e.id,e);}
  await write(s=>{for(const e of merged.values())s.put(e);});
  replaceFavorites([...new Set([...getFavorites(),...input.favorites])]);
}
export async function exportLibrary(){
  const entries=await getEntries();
  const url=URL.createObjectURL(new Blob([JSON.stringify({schema:1,entries,favorites:getFavorites()},null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='pocketlibrary-backup.json';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
