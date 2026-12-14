import {useEffect,useMemo,useRef,useState} from 'react';
import {getEntries,removeEntry,getFavorites,replaceFavorites,importLibrary,exportLibrary,labels,statuses,type Entry,type Status} from '../lib/library';
type Record={id:string;title:string;provider:string;platform:string|null};
export default function Library({records,base}:{records:Record[];base:string}){
  const [entries,setEntries]=useState<Entry[]>([]);
  const [favorites,setFavorites]=useState<string[]>([]);
  const [filter,setFilter]=useState<Status|'all'|'favorites'>('all');
  const [query,setQuery]=useState('');
  const [message,setMessage]=useState('');
  const [loaded,setLoaded]=useState(false);
  const input=useRef<HTMLInputElement>(null);
  const byId=useMemo(()=>new Map(records.map(r=>[r.id,r])),[records]);
  async function refresh(){try{setEntries(await getEntries());setFavorites(getFavorites());setLoaded(true);}catch{setMessage('IndexedDB is unavailable.');}}
  useEffect(()=>{void refresh();const fn=()=>{void refresh();};window.addEventListener('pocketlibrary-change',fn);window.addEventListener('storage',fn);return()=>{window.removeEventListener('pocketlibrary-change',fn);window.removeEventListener('storage',fn);};},[]);
  const map=new Map(entries.map(e=>[e.id,e]));
  const ids=[...new Set([...entries.map(e=>e.id),...favorites])].filter(id=>(filter==='all'||(filter==='favorites'?favorites.includes(id):map.get(id)?.status===filter))&&(!query||((byId.get(id)?.title||id).toLowerCase().includes(query.toLowerCase())))).sort((a,b)=>(byId.get(a)?.title||a).localeCompare(byId.get(b)?.title||b));
  async function loadFile(file:File){try{if(file.size>20*1024*1024)throw new Error('Backup too large');await importLibrary(await file.text());await refresh();setMessage('Backup merged successfully.');}catch(e){setMessage(e instanceof Error?e.message:'Import failed');}finally{if(input.current)input.current.value='';}}
  async function remove(id:string){try{if(map.has(id))await removeEntry(id);replaceFavorites(getFavorites().filter(x=>x!==id));await refresh();setMessage('Removed.');}catch{setMessage('Could not remove entry.');}}
  return <><div className="library-stats"><button onClick={()=>setFilter('all')} aria-pressed={filter==='all'}>All <strong>{new Set([...entries.map(e=>e.id),...favorites]).size}</strong></button>{statuses.map(s=><button key={s} onClick={()=>setFilter(s)} aria-pressed={filter===s}>{labels[s]} <strong>{entries.filter(e=>e.status===s).length}</strong></button>)}<button onClick={()=>setFilter('favorites')} aria-pressed={filter==='favorites'}>Favorites <strong>{favorites.length}</strong></button></div><div className="library-toolbar"><input aria-label="Search library" placeholder="Search your library" type="search" value={query} onChange={e=>setQuery(e.target.value)}/><button disabled={!loaded} onClick={()=>{void exportLibrary().catch(()=>setMessage('Export failed.'));}}>Export JSON</button><button disabled={!loaded} onClick={()=>input.current?.click()}>Import JSON</button><input ref={input} type="file" accept=".json,application/json" hidden onChange={e=>{const file=e.target.files?.[0];if(file)void loadFile(file);}}/></div><p role="status">{message}</p>{loaded&&ids.length===0&&<div className="panel"><h2>No matching games</h2><p>Add a game from the catalog or mark it in its detail page.</p><a href={base}>Browse catalog →</a></div>}<div className="library-list">{ids.map(id=>{const r=byId.get(id),e=map.get(id);return <article className="library-row" key={id}><div><h3>{r?<a href={base+'games/'+id+'/'}>{r.title}</a>:id}</h3><p>{r?r.provider+(r.platform?' · '+r.platform:''):'Not in current catalog'}</p>{e?.notes&&<p className="personal-note">{e.notes}</p>}</div><div>{e&&<span className="badge">{labels[e.status]}</span>}{favorites.includes(id)&&<span className="badge">Favorite</span>}</div><button onClick={()=>{void remove(id);}} aria-label={'Remove '+(r?.title||id)}>Remove</button></article>;})}</div></>;
}
