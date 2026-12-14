import {test,expect} from '@playwright/test';
import {summarize,validateReport,type Report} from '../../src/lib/compatibility';
const base:Report={id:'fixture',implementationId:'fixture-game',device:'rg40xx-h',firmware:'muOS',firmwareVersion:'fixture-version',runtime:'fixture-runtime',runtimeVersion:'1',status:'playable',confidence:'developer',fpsMin:29,fpsMax:30,settings:'Fixture only',observations:'Synthetic test fixture',testedAt:'2026-01-01',reviewedAt:'2026-01-02',source:'https://example.org/report'};
test('compatibility is scoped to exact device and firmware',()=>{
  expect(summarize([base],'rg40xx-h','muOS')).toEqual({status:'playable',reports:1,verified:true});
  expect(summarize([base],'rg40xx-v','muOS').status).toBe('untested');
  expect(summarize([base],'rg40xx-h','KNULLI').status).toBe('untested');
  expect(summarize([{...base,testedAt:null}],'rg40xx-h','muOS').verified).toBe(false);
  expect(summarize([{...base,confidence:'community'}],'rg40xx-h','muOS').verified).toBe(false);
  expect(summarize([base,{...base,id:'other',status:'limited'}],'rg40xx-h','muOS').status).toBe('conflicting');
  expect(()=>validateReport({...base,fpsMin:50,fpsMax:30})).toThrow();
  expect(()=>validateReport({...base,source:'javascript:alert(1)'})).toThrow();
});
test('catalog exposes exact handheld reports and never inherits them',async({page})=>{
  await page.goto('/pocketlibrary/?device=rg35xx-h&firmware=muOS&status=reported');
  await expect(page.getByLabel('Device',{exact:true})).toHaveValue('rg35xx-h');
  await expect(page.getByLabel('Compatibility',{exact:true})).toHaveValue('reported');
  const halo=page.locator('article.card').filter({has:page.getByRole('heading',{name:'Halo: Combat Evolved',exact:true})});
  await expect(halo).toBeVisible();
  await page.getByLabel('Device',{exact:true}).selectOption('rg40xx-h');
  await expect(halo).toHaveCount(0);
  await page.goto('/pocketlibrary/games/gh-halo-ce/');
  await expect(page.getByRole('heading',{name:'Will it run on my handheld?'})).toBeVisible();
  await expect(page.getByLabel('Device',{exact:true})).toBeEnabled();
  await page.getByLabel('Device',{exact:true}).selectOption('rg35xx-h');
  await page.getByLabel('Firmware',{exact:true}).selectOption('KNULLI');
  await expect(page.getByText('38–47',{exact:true})).toBeVisible();
});
