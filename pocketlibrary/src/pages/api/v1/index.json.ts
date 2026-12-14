import type {APIRoute} from 'astro';
import {db,devices,activeReports,link,wikidataSyncedAt,wikidataStatus} from '../../../lib/data';
import {artworkEntries} from '../../../lib/artwork';
export const prerender=true;
export const GET:APIRoute=()=>new Response(JSON.stringify({
  schema:1, count:db.ports.length, sources:[...new Set(db.ports.map(p=>p.provider))].map(provider=>({provider,count:db.ports.filter(p=>p.provider===provider).length})),
  sync:{portmaster:{at:db.syncedAt,status:db.sourceStatus},wikidata:{at:wikidataSyncedAt,status:wikidataStatus}},
  endpoints:{catalog:link('api/v1/catalog.json'),devices:link('api/v1/devices.json'),compatibility:link('api/v1/compatibility.json'),artwork:link('api/v1/artwork.json')},
  counts:{devices:devices.length,reports:activeReports.length,artwork:artworkEntries.length}
}),{headers:{'Content-Type':'application/json; charset=utf-8'}});
