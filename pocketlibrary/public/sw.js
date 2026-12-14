/* Scoped, bounded offline cache. No external assets or private data. */
const ROOT = new URL(self.registration.scope);
const CACHE_PREFIX = 'pocketlibrary:' + ROOT.pathname + ':';
const CACHE = CACHE_PREFIX + 'v1';
const MAX = 100;
const inScope = url => url.origin === ROOT.origin && url.pathname.startsWith(ROOT.pathname);
const home = new URL('./', ROOT).href;
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([home,new URL('offline/',ROOT).href,new URL('icon.svg',ROOT).href])));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key=>key.startsWith(CACHE_PREFIX)&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
async function trim(cache){
  const keys=await cache.keys();
  const protectedURLs=new Set([home,new URL('offline/',ROOT).href,new URL('icon.svg',ROOT).href]);
  const evict=keys.filter(key=>!protectedURLs.has(key.url));
  for(const key of evict.slice(0,Math.max(0,keys.length-MAX)))await cache.delete(key);
}
self.addEventListener('fetch', event => {
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||!inScope(url)||request.headers.has('range'))return;
  const navigation=request.mode==='navigate';
  const asset=/\/_astro\//.test(url.pathname)||url.pathname.startsWith(new URL('artwork/',ROOT).pathname);
  if(!navigation&&!asset)return;
  // Static Astro pages are identical regardless of client-side filter queries.
  const key=navigation?url.origin+url.pathname:request;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    if(asset){const cached=await cache.match(key);if(cached)return cached;}
    try{
      const response=await fetch(request);
      if(response.ok&&response.type==='basic'){try{await cache.put(key,response.clone());await trim(cache);}catch{/* cache quota must not break navigation */}}
      return response;
    }catch{
      return (await cache.match(key))||(navigation?(await cache.match(new URL('offline/',ROOT).href))||Response.error():Response.error());
    }
  })());
});
