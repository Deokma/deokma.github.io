import fs from 'node:fs';
import path from 'node:path';
type Snapshot={schema:number;syncedAt:string|null;source:string;ports:Record<string,number>};
const file=path.resolve('data/port-stats.json');
const snapshot:Snapshot=fs.existsSync(file)?JSON.parse(fs.readFileSync(file,'utf8')):{schema:1,syncedAt:null,source:'https://raw.githubusercontent.com/PortsMaster/PortMaster-Info/main/port_stats.json',ports:{}};
if(snapshot.schema!==1||!snapshot.ports||Object.values(snapshot.ports).some(v=>!Number.isSafeInteger(v)||v<0))throw new Error('Invalid download counters');
export const downloadsFor=(id:string):number|null=>Object.hasOwn(snapshot.ports,id)?snapshot.ports[id]:null;
export const statsSyncedAt=snapshot.syncedAt;
export const statsSource='https://github.com/PortsMaster/PortMaster-Info/blob/main/port_stats.json';
