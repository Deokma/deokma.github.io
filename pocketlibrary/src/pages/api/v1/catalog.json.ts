import type {APIRoute} from 'astro';
import {downloadsFor} from '../../../lib/stats';
import {db,link} from '../../../lib/data';
export const prerender=true;
export const GET:APIRoute=()=>new Response(JSON.stringify({schema:1,records:db.ports.map(p=>({...p,downloads:downloadsFor(p.id),detail:link('games/'+p.id+'/')}))}),{headers:{'Content-Type':'application/json; charset=utf-8'}});
