import type {APIRoute} from 'astro';
import {artworkEntries,artworkURL} from '../../../lib/artwork';
import {link} from '../../../lib/data';
export const prerender=true;
export const GET:APIRoute=()=>new Response(JSON.stringify({schema:1,images:artworkEntries.map(a=>({...a,asset:artworkURL(a.asset,link()),fallback:a.fallback?artworkURL(a.fallback,link()):null}))}),{headers:{'Content-Type':'application/json; charset=utf-8'}});
