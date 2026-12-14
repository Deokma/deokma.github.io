import {test,expect} from '@playwright/test';
test('static data endpoints and matching manifest',async({request})=>{
 const base='/pocketlibrary/api/v1/';
 const manifest=await (await request.get(base+'index.json')).json();
 const catalog=await (await request.get(base+'catalog.json')).json();
 const reports=await (await request.get(base+'compatibility.json')).json();
 const devices=await (await request.get(base+'devices.json')).json();
 const artwork=await (await request.get(base+'artwork.json')).json();
 expect(manifest.schema).toBe(1);
 expect(catalog.records.length).toBe(manifest.count);
 expect(manifest.sources.reduce((n:number,s:{count:number})=>n+s.count,0)).toBe(manifest.count);
 const ids=new Set(catalog.records.map((r:{id:string})=>r.id));
 expect(ids.size).toBe(manifest.count);
 expect(reports.reports.every((r:{implementationId:string})=>ids.has(r.implementationId))).toBe(true);
 expect(reports.reports.length).toBe(manifest.counts.reports);
 expect(devices.devices.length).toBe(manifest.counts.devices);
 expect(artwork.images.length).toBe(manifest.counts.artwork);
 const pwa=await (await request.get('/pocketlibrary/manifest.webmanifest')).json();
 expect(pwa.scope).toBe('/pocketlibrary/');
 expect(pwa.start_url).toBe(pwa.scope);
});
test('cached page and offline fallback',async({page,request})=>{
 const network='/__pocketlibrary_test__/network?mode=';
 await page.goto('/pocketlibrary/');
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);
 await page.reload();
 await expect(page).toHaveURL(/device=/);
 await page.goto('/pocketlibrary/sources/');
 await expect(page.getByRole('heading',{name:'Data sources'})).toBeVisible();
 await expect.poll(()=>page.evaluate(async()=>{
   const cached=await caches.match(new URL('/pocketlibrary/sources/',location.origin).href);
   return !!cached;
 })).toBe(true);
 // Playwright's context.setOffline does not reliably disconnect service-worker
 // fetches. Close the network connection itself, for all browser targets.
 try {
   expect((await request.post(network+'offline')).status()).toBe(204);
   await page.reload();
   await expect(page.getByRole('heading',{name:'Data sources'})).toBeVisible();
   await page.goto('/pocketlibrary/not-cached-example/');
   await expect(page.getByRole('heading',{name:"You're offline."})).toBeVisible();
 } finally {
   expect((await request.post(network+'online')).status()).toBe(204);
 }
 // A genuine online 404 must remain a 404 rather than an offline page.
 const response=await page.goto('/pocketlibrary/not-cached-example/');
 expect(response?.status()).toBe(404);
 await expect(page.getByRole('heading',{name:"You're offline."})).toHaveCount(0);
});
