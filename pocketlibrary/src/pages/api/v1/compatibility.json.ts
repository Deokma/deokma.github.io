import type {APIRoute} from 'astro';
import {activeReports} from '../../../lib/data';
export const prerender=true;
export const GET:APIRoute=()=>new Response(JSON.stringify({schema:1,reports:activeReports}),{headers:{'Content-Type':'application/json; charset=utf-8'}});
