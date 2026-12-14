import type {APIRoute} from 'astro';
import {link} from '../lib/data';
export const prerender=true;
export const GET:APIRoute=()=>new Response(JSON.stringify({id:link(),name:'PocketLibrary',short_name:'PocketLibrary',description:'Handheld gaming catalog',start_url:link(),scope:link(),display:'standalone',background_color:'#13171b',theme_color:'#13171b',icons:[{src:link('icon.svg'),sizes:'any',type:'image/svg+xml',purpose:'any'}]}),{headers:{'Content-Type':'application/manifest+json'}});
