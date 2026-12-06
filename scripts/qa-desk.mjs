import { launchBrowser } from './browser.mjs';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
await mkdir('artifacts/desk',{recursive:true});
const browser=await launchBrowser(),page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});page.setDefaultTimeout(20000);
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const state=()=>page.evaluate(()=>window.__roomDebug.snapshot());
async function click(id){await frame();const p=await page.evaluate(id=>window.__roomDebug.objects().find(o=>o.id===id),id);assert.ok(p.visible&&p.x>0&&p.x<1440&&p.y>0&&p.y<1000,JSON.stringify(p));await page.mouse.click(p.x,p.y);await frame();}
try{
  await page.goto('http://127.0.0.1:5173/');await page.locator('#loading').waitFor({state:'hidden'});for(let i=0;i<3;i++)await page.locator('#story-next').click();await page.locator('#welcome').waitFor({state:'hidden'});
  await page.locator('[data-view="desk"]').click();await frame();assert.equal((await state()).deskLampOn,false);await click('deskLamp');assert.equal((await state()).deskLampOn,true);await page.screenshot({path:'artifacts/desk/lamp-on.png'});await click('deskLamp');assert.equal((await state()).deskLampOn,false);
  await click('phone');assert.ok(await page.locator('.iphone5').isVisible());assert.match(await page.locator('.phone-chat').innerText(),/Sarah & Mom/);await page.screenshot({path:'artifacts/desk/iphone5.png'});await page.keyboard.press('Escape');
  const trays=['jewelry','stationery','newspapers'];const expected=[6,4,3];
  for(const [i,name]of trays.entries()){
    await click(`desk-drawer-${name}`);await page.locator('.drawer-preview img').evaluate(img=>img.decode());
    const d=(await state()).drawers.find(d=>d.id===`desk-drawer-${name}`);assert.equal(d.open,true);assert.ok(d.offset>.05);assert.equal(d.itemsVisible,true);assert.equal(await page.locator('[data-desk-item]').count(),expected[i]);
    await page.screenshot({path:`artifacts/desk/${name}.png`});
    const ids=await page.locator('[data-desk-item]').evaluateAll(nodes=>nodes.map(n=>n.dataset.deskItem));
    for(const id of ids){await page.locator(`[data-desk-item="${id}"]`).click();assert.ok((await page.locator('#detail-title').innerText()).length>4);if(name==='newspapers'){assert.match(await page.locator('#detail-tag').innerText(),/2016/);assert.equal(await page.locator('.newspaper-columns p').count(),3);if(id==='desk-paper-city')await page.screenshot({path:'artifacts/desk/newspaper-reading.png'});}else await page.locator('#detail-content img').evaluate(img=>img.decode());await page.locator('[data-desk-inspect]').click();}
    if(name==='jewelry'){await page.keyboard.press('Escape');await page.screenshot({path:'artifacts/desk/open-drawer-room.png'});await click('desk-drawer-stationery');assert.equal((await state()).drawers.filter(d=>d.open).length,1);await page.locator('[data-desk-close]').click();await click('desk-drawer-jewelry');}
    for(const width of [390,320]){await page.setViewportSize({width,height:844});await frame();assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.ok(await page.locator('.drawer-items').evaluate(n=>{const r=n.getBoundingClientRect();return r.x>=0&&r.right<=innerWidth;}));await page.screenshot({path:`artifacts/desk/${name}-${width}.png`});await page.setViewportSize({width:1440,height:1000});await frame();}
    await page.locator('[data-desk-close]').click();assert.equal((await state()).drawers.some(d=>d.open),false);assert.equal((await state()).drawers.some(d=>d.itemsVisible),false);
  }
  await click('phone');for(const width of [390,320]){await page.setViewportSize({width,height:844});await frame();assert.ok(await page.locator('.iphone5').evaluate(n=>{const r=n.getBoundingClientRect();return r.x>=0&&r.right<=innerWidth;}));await page.screenshot({path:`artifacts/desk/phone-${width}.png`});}await page.keyboard.press('Escape');
  await page.reload();await page.locator('#loading').waitFor({state:'hidden'});assert.equal((await state()).deskLampOn,false);assert.equal((await state()).drawers.some(d=>d.open),false);
  assert.deepEqual(errors,[]);console.log('Desk lamp toggles, iPhone 5 messages, three sliding drawers, all 13 contents, exclusive opening/closing, 320/390px layouts and fresh reset passed.');
}finally{await browser.close();}
