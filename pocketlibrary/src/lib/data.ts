import fs from 'node:fs';
import path from 'node:path';
import seed from '../../data/seed.json';
import devices from '../../data/devices.json';
import oldbits from '../../data/oldbits-curated.json';
export type Development = 'available' | 'early-access' | 'in-development' | 'announced' | 'unknown';
export type Port = {
  id:string; title:string; provider:string; kind:string; genres:string[];
  ready:boolean|null; architectures:string[]; requirements:string[]; runtimes:string[];
  updated:string|null; source:string; compatibility:string; platform:string|null;
  year:number|null; development:Development; verifiedAt:string|null;
};
type RawPort = Omit<Port,'platform'|'year'|'development'|'verifiedAt'>;
type RawDatabase = {schema:number; syncedAt:string|null; sourceStatus:string; ports:RawPort[]};
const snapshot=path.resolve('data/snapshot.json');
const raw:RawDatabase=fs.existsSync(snapshot)?JSON.parse(fs.readFileSync(snapshot,'utf8')):seed;
if(raw.schema!==1||!Array.isArray(raw.ports)||!raw.ports.length)throw new Error('Invalid provider snapshot');
export const portmaster:Port[]=raw.ports.map(p=>({...p,source:'https://portmaster.games/port/?name='+encodeURIComponent(p.id.slice(3,-4)),platform:null,year:null,development:'unknown',verifiedAt:raw.syncedAt}));
export const curated:Port[]=oldbits.map(p=>({...p,development:p.development as Development}));
export const db={...raw,ports:[...portmaster,...curated]};
export const developmentLabel:Record<Development,string>={available:'Listed available','early-access':'Early access','in-development':'In development',announced:'Announced',unknown:'Status not specified'};
const ids=new Set<string>();
for(const p of db.ports){
  const validSource=p.provider==='PortMaster'?/^pm-[a-z0-9][a-z0-9._-]*\.zip$/.test(p.id)&&p.source.startsWith('https://portmaster.games/port/?name='):p.provider==='OldBits Hub'&&/^ob-[a-z0-9-]+$/.test(p.id)&&p.source==='https://oldbits.net/games/'+p.id.slice(3);
  if(!validSource||!p.title.trim()||ids.has(p.id)||p.compatibility!=='untested'||!Object.hasOwn(developmentLabel,p.development)||!Array.isArray(p.genres))throw new Error('Invalid record: '+p.id);
  ids.add(p.id);
}
export {devices};
export const base=import.meta.env.BASE_URL.replace(/\/?$/,'/');
export const link=(route='')=>base+route;
