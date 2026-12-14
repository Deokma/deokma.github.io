import { useEffect, useMemo, useState } from 'react';
import MiniSearch from 'minisearch';
import ArtworkTile from './ArtworkTile';
import {summarize,resultLabel,type Report} from '../lib/compatibility';
import {launchLabels} from '../lib/launch';
import { Search, Heart, Shuffle, Gamepad2, List, Grid2X2 } from 'lucide-react';

type Record = {id:string;title:string;provider:string;genres:string[];ready:boolean|null;updated:string|null;compatibility:string;platform:string|null;development:string;kind:string;artwork:string|null;artworkFallback:string|null;artworkKind:string|null;downloads:number|null};
type Device = {id:string;name:string;firmware:string[]};
type Props = {records:Record[];devices:Device[];base:string;reports:Report[]};
const PAGE = 24;
const key = 'pocketlibrary-v1';
type Prefs = {device?:string;firmware?:string;favorites?:string[];layout?:string};
function load():Prefs {try{return JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{return {}}}
function save(value:Prefs){try{localStorage.setItem(key,JSON.stringify(value))}catch{/* storage can be unavailable */}}
function selectLabel(value:string){return value.replace(/(^|\s)\S/g,m=>m.toUpperCase())}
export default function Catalog({records,devices,base,reports}:Props){
  const [query,setQuery]=useState('');
  const [device,setDevice]=useState('rg40xx-h');
  const [firmware,setFirmware]=useState('muOS');
  const [genre,setGenre]=useState('');
  const [provider,setProvider]=useState('');
  const [kind,setKind]=useState('');
  const [platform,setPlatform]=useState('');
  const [development,setDevelopment]=useState('');
  const [ready,setReady]=useState('');
  const [status,setStatus]=useState('all');
  const [sort,setSort]=useState('relevance');
  const [favorites,setFavorites]=useState<string[]>([]);
  const [onlyFav,setOnlyFav]=useState(false);
  const [layout,setLayout]=useState('grid');
  const [page,setPage]=useState(1);
  const [hydrated,setHydrated]=useState(false);
  useEffect(()=>{
    const p=load(), params=new URLSearchParams(location.search);
    const d=devices.find(d=>d.id===(params.get('device')||p.device))||devices[0];
    setDevice(d.id);
    const f=params.get('firmware')||p.firmware||'muOS';
    setFirmware(d.firmware.includes(f)?f:d.firmware[0]);
    setQuery(params.get('q')||'');
    setGenre(params.get('genre')||'');
    setProvider(params.get('provider')||'');setKind(params.get('kind')||'');setPlatform(params.get('platform')||'');setDevelopment(params.get('development')||'');
    setReady(params.get('ready')||'');
    setStatus(['verified','reported','playable','limited','untested'].includes(params.get('status')||'')?params.get('status')!:'all');
    setSort(['az','updated','downloads'].includes(params.get('sort')||'')?params.get('sort')!:'relevance');
    setOnlyFav(params.get('favorites')==='1');
    setFavorites(Array.isArray(p.favorites)?p.favorites.filter(x=>typeof x==='string'):[]);
    setLayout(p.layout==='list'?'list':'grid');
    setHydrated(true);
  },[devices]);
  useEffect(()=>{
    if(!hydrated)return;
    save({device,firmware,favorites,layout});
    const p=new URLSearchParams();
    p.set('device',device);p.set('firmware',firmware);
    if(query)p.set('q',query);if(genre)p.set('genre',genre);if(ready)p.set('ready',ready);
    if(provider)p.set('provider',provider);if(kind)p.set('kind',kind);if(platform)p.set('platform',platform);if(development)p.set('development',development);
    if(status!=='all')p.set('status',status);if(sort!=='relevance')p.set('sort',sort);if(onlyFav)p.set('favorites','1');
    history.replaceState(null,'',location.pathname+'?'+p.toString()+location.hash);
  },[hydrated,query,device,firmware,genre,provider,kind,platform,development,ready,status,sort,onlyFav,favorites,layout]);
  useEffect(()=>setPage(1),[query,device,firmware,genre,provider,kind,platform,development,ready,status,sort,onlyFav]);
  const search=useMemo(()=>{
    const s=new MiniSearch<Record>({fields:['title','genres','provider','platform','kind'],storeFields:['id'],extractField:(doc,field)=>Array.isArray(doc[field as keyof Record])?(doc[field as keyof Record] as string[]).join(' '):String(doc[field as keyof Record]??'')});
    s.addAll(records);return s;
  },[records]);
  const byId=useMemo(()=>new Map(records.map(r=>[r.id,r])),[records]);
  const genres=useMemo(()=>Array.from(new Set(records.flatMap(r=>r.genres))).sort(),[records]);
  const providers=useMemo(()=>Array.from(new Set(records.map(r=>r.provider))).sort(),[records]);
  const platforms=useMemo(()=>Array.from(new Set(records.map(r=>r.platform).filter((x):x is string=>!!x))).sort(),[records]);
  const selected=devices.find(d=>d.id===device)||devices[0];
  const evidence=useMemo(()=>{const grouped=new Map<string,Report[]>();for(const report of reports){const list=grouped.get(report.implementationId)||[];list.push(report);grouped.set(report.implementationId,list);}return new Map([...grouped].map(([id,list])=>[id,summarize(list,device,firmware)]));},[reports,device,firmware]);
  const empty={status:'untested' as const,reports:0,verified:false};
  const filtered=useMemo(()=>{
    const initial=query.trim()?search.search(query.trim(),{prefix:true,fuzzy:0.2,boost:{title:4}}).map(x=>byId.get(String(x.id))!).filter(Boolean):records;
    const out=initial.filter(r=>(!genre||r.genres.includes(genre))&&(!provider||r.provider===provider)&&(!kind||r.kind===kind)&&(!platform||r.platform===platform)&&(!development||r.development===development)&&(!ready||(ready==='yes'?r.ready===true:ready==='no'?r.ready===false:r.ready===null))&&(status==='all'||(status==='verified'&&evidence.get(r.id)?.verified===true&&['perfect','playable'].includes(evidence.get(r.id)!.status))||(status==='reported'&&(evidence.get(r.id)?.reports||0)>0)||(status==='playable'&&['perfect','playable'].includes(evidence.get(r.id)?.status||''))||(status==='limited'&&evidence.get(r.id)?.status==='limited')||(status==='untested'&&(!evidence.has(r.id)||evidence.get(r.id)?.status==='untested')))&&(!onlyFav||favorites.includes(r.id)));
    if(sort==='downloads')out.sort((a,b)=>(b.downloads??-1)-(a.downloads??-1)||a.title.localeCompare(b.title));
    else if(sort==='updated')out.sort((a,b)=>(b.updated||'').localeCompare(a.updated||'')||a.title.localeCompare(b.title));
    else if(sort==='az'||!query.trim())out.sort((a,b)=>a.title.localeCompare(b.title));
    return out;
  },[records,query,search,byId,genre,provider,kind,platform,development,ready,status,onlyFav,favorites,sort,evidence]);
  const pages=Math.max(1,Math.ceil(filtered.length/PAGE));
  const current=Math.min(page,pages);
  function toggle(id:string){setFavorites(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id])}
  function reset(){setQuery('');setGenre('');setProvider('');setKind('');setPlatform('');setDevelopment('');setReady('');setStatus('all');setOnlyFav(false);setSort('relevance')}
  function openRandom(){if(filtered.length){const record=filtered[Math.floor(Math.random()*filtered.length)];location.assign(base+'games/'+record.id+'/')}}
  return <div className="browser">
    <aside className="filters">
      <h3><Gamepad2 size={18}/> Your handheld</h3>
      <label>Device<select aria-label="Device" value={selected.id} onChange={e=>{const d=devices.find(x=>x.id===e.target.value)!;setDevice(d.id);setFirmware(d.firmware.includes(firmware)?firmware:d.firmware[0])}}>{devices.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select></label>
      <label>Firmware<select aria-label="Firmware" value={firmware} onChange={e=>setFirmware(e.target.value)}>{selected.firmware.map(f=><option key={f}>{f}</option>)}</select></label>
      <p className="subtle">Compatibility filters use reviewed reports for this device and firmware only.</p>
      <hr/>
      <h3>Refine catalog</h3>
      <label>Source<select aria-label="Source" value={provider} onChange={e=>setProvider(e.target.value)}><option value="">All sources</option>{providers.map(p=><option key={p}>{p}</option>)}</select></label>
      <label>Launch method<select aria-label="Launch method" value={kind} onChange={e=>setKind(e.target.value)}><option value="">All methods</option>{Object.entries(launchLabels).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
      <label>Original platform<select aria-label="Original platform" value={platform} onChange={e=>setPlatform(e.target.value)}><option value="">All platforms</option>{platforms.map(p=><option key={p}>{p}</option>)}</select></label>
      <label>Development<select aria-label="Development" value={development} onChange={e=>setDevelopment(e.target.value)}><option value="">Any status</option><option value="available">Listed available</option><option value="early-access">Early access</option><option value="in-development">In development</option><option value="announced">Announced</option><option value="unknown">Status not specified</option></select></label>
      <label>Compatibility<select aria-label="Compatibility" value={status} onChange={e=>setStatus(e.target.value)}><option value="all">All listings</option><option value="verified">Developer-verified playable</option><option value="reported">Has a report</option><option value="playable">Reported playable</option><option value="limited">Limited</option><option value="untested">Untested</option></select></label>
      <label>Genre<select aria-label="Genre" value={genre} onChange={e=>setGenre(e.target.value)}><option value="">All genres</option>{genres.map(g=><option value={g} key={g}>{selectLabel(g)}</option>)}</select></label>
      <label>Original files / setup<select aria-label="Original files / setup" value={ready} onChange={e=>setReady(e.target.value)}><option value="">Any</option><option value="yes">Ready to run</option><option value="no">Additional setup</option><option value="unknown">Unknown</option></select></label>
      <button className={'filter-button '+(onlyFav?'active':'')} onClick={()=>setOnlyFav(!onlyFav)} aria-pressed={onlyFav}><Heart size={16}/> Favorites ({favorites.length})</button>
      <button className="filter-button" onClick={reset}>Reset filters</button>
    </aside>
    <section className="results" aria-label="Catalog results">
      <div className="toolbar"><label className="search"><Search size={19}/><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search titles, genres, ports…" aria-label="Search catalog"/></label><button className="icon" title="Random matching game" aria-label="Random matching game" disabled={!filtered.length} onClick={openRandom}><Shuffle size={18}/></button></div>
      <div className="result-meta"><span aria-live="polite">{filtered.length.toLocaleString('en-US')} results</span><div className="view-controls"><label>Sort <select aria-label="Sort " value={sort} onChange={e=>setSort(e.target.value)}><option value="relevance">Relevance</option><option value="az">A–Z</option><option value="updated">Recently updated</option><option value="downloads">PortMaster downloads</option></select></label><button className={'icon '+(layout==='grid'?'active':'')} aria-label="Grid view" aria-pressed={layout==='grid'} onClick={()=>setLayout('grid')}><Grid2X2 size={17}/></button><button className={'icon '+(layout==='list'?'active':'')} aria-label="List view" aria-pressed={layout==='list'} onClick={()=>setLayout('list')}><List size={17}/></button></div></div>
      {filtered.length===0?<div className="panel"><h2>No matching records</h2><p>{status==='verified'?'No developer-verified playable results for this device and firmware.':'Try a different search or reset your filters.'}</p><button onClick={reset}>Show all listings</button></div>:
      <div className={layout==='grid'?'grid cards':'list cards'}>{filtered.slice((current-1)*PAGE,current*PAGE).map(r=><article className="card" key={r.id}><a href={base+'games/'+r.id+'/'} className="card-link"><ArtworkTile key={r.id+String(r.artwork)} title={r.title} label={r.platform||r.genres[0]||'PORT'} src={r.artwork} fallback={r.artworkFallback} kind={r.artworkKind}/><div className="card-body"><div className="eyebrow">{r.provider}{r.platform?' · '+r.platform:''}</div><h3>{r.title}</h3><span className={'badge compat-'+(evidence.get(r.id)||empty).status}>{resultLabel[(evidence.get(r.id)||empty).status]}{(evidence.get(r.id)||empty).reports?' · reported':''}</span><p>{r.kind==='emulation'?'Emulation candidate':r.kind==='engine'?'ScummVM · Official downloads':r.kind==='native'||r.kind==='decompilation'?launchLabels[r.kind]+' · Original files needed':r.kind==='recompilation'?selectLabel(r.development.replaceAll('-',' '))+' · Reported ARM recompilation':r.ready===true?'Ready to run':r.ready===false?'Additional setup':'Setup unknown'}</p>{r.downloads!==null&&<p className="subtle">{r.downloads.toLocaleString('en-US')} package downloads</p>}</div></a><button className={'favorite icon '+(favorites.includes(r.id)?'active':'')} aria-pressed={favorites.includes(r.id)} aria-label={'Favorite '+r.title} onClick={()=>toggle(r.id)}><Heart size={17} fill={favorites.includes(r.id)?'currentColor':'none'}/></button></article>)}</div>}
      <div className="pagination"><button disabled={current===1} onClick={()=>setPage(current-1)}>Previous</button><span>Page {current} / {pages}</span><button disabled={current===pages} onClick={()=>setPage(current+1)}>Next</button></div>
    </section>
  </div>
}
