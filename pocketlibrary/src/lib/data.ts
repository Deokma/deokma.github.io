import fs from 'node:fs';
import path from 'node:path';
import seed from '../../data/seed.json';
import devices from '../../data/devices.json';
export type Port = {
  id: string; title: string; provider: string; kind: string; genres: string[];
  ready: boolean | null; architectures: string[]; requirements: string[];
  runtimes: string[]; updated: string | null; source: string; compatibility: string;
};
export type Database = { schema: number; syncedAt: string | null; sourceStatus: string; ports: Port[] };
const snapshot = path.resolve('data/snapshot.json');
export const db: Database = fs.existsSync(snapshot)
  ? JSON.parse(fs.readFileSync(snapshot, 'utf8')) : seed;
if (db.schema !== 1 || !db.ports.length || new Set(db.ports.map(p => p.id)).size !== db.ports.length)
  throw new Error('Invalid database');
for (const p of db.ports) {
  if (!/^pm-[a-z0-9][a-z0-9._-]*\.zip$/.test(p.id) || !p.title ||
      !p.source.startsWith('https://github.com/PortsMaster/PortMaster-New/tree/main/ports/') ||
      p.compatibility !== 'untested') throw new Error('Invalid record: ' + p.id);
}
export { devices };
export const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const link = (route = '') => base + route;
