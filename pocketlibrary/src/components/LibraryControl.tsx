import {useEffect,useState} from 'react';
import {getEntries,setEntry,removeEntry,statuses,labels,type Status} from '../lib/library';
export default function LibraryControl({id}:{id:string}){
  const [status,change]=useState<Status|''>('');
  const [notes,setNotes]=useState('');
  const [message,setMessage]=useState('');
  const [ready,setReady]=useState(false);
  useEffect(()=>{let active=true;getEntries().then(entries=>{if(!active)return;const e=entries.find(e=>e.id===id);change(e?.status||'');setNotes(e?.notes||'');setReady(true);}).catch(()=>{if(active)setMessage('Local library is unavailable.');});return()=>{active=false;};},[id]);
  async function save(){setMessage('');try{if(status)await setEntry(id,status,notes);else await removeEntry(id);setMessage(status?'Saved to your library.':'Removed from library.');}catch{setMessage('Unable to save in this browser.');}}
  return <section className="panel"><h2>My library</h2><p>Private to this browser. Track your own copy, not community compatibility.</p><div className="library-editor"><label>Game status<select aria-label="Game status" disabled={!ready} value={status} onChange={e=>change(e.target.value as Status|'')}><option value="">Not in library</option>{statuses.map(s=><option value={s} key={s}>{labels[s]}</option>)}</select></label><label>Notes<textarea aria-label="Notes" disabled={!ready} maxLength={4000} value={notes} onChange={e=>setNotes(e.target.value)} rows={3} placeholder="Installation details, settings or progress"/></label><button disabled={!ready} onClick={save}>Save</button><p role="status">{message}</p></div></section>;
}
