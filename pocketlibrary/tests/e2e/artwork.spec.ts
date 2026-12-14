import {test,expect} from '@playwright/test';
type Image={id:string;title:string;asset:string;fallback:string|null;kind:string;remote:boolean};
test('artwork sources use correct URLs and missing images fall back to a title',async({page,request})=>{
  const response=await request.get('/pocketlibrary/api/v1/artwork.json');
  expect(response.ok()).toBe(true);
  const images:Image[]=(await response.json()).images;
  for(const image of images){
    expect(['cover','screenshot']).toContain(image.kind);
    expect(image.remote?image.asset.startsWith('https://raw.githubusercontent.com/'):image.asset.startsWith('/pocketlibrary/artwork/')).toBe(true);
    if(image.fallback)expect(/^https:\/\/raw\.githubusercontent\.com\/|^\/pocketlibrary\/artwork\//.test(image.fallback)).toBe(true);
  }
  const remote=images.find(a=>a.remote&&!a.fallback);
  if(remote){
    await page.route('https://raw.githubusercontent.com/**',route=>route.abort());
    await page.goto('/pocketlibrary/games/'+remote.id+'/');
    const tile=page.locator('.detail .art-tile');
    await expect(tile.locator('img')).toBeHidden();
    await expect(tile.locator('.tile-title')).toHaveText(remote.title);
  }else{
    // Pull request builds use the offline seed; test the title-only card there.
    await page.goto('/pocketlibrary/games/pm-2048.zip/');
    await expect(page.locator('.detail .tile-title')).toHaveText('2048');
  }
  const local=images.find(a=>!a.remote);
  if(local){
    const image=await request.get(local.asset);
    expect(image.ok()).toBe(true);
    expect(image.headers()['content-type']).toMatch(/^image\//);
  }
});
