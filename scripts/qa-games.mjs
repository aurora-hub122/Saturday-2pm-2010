import { launchBrowser } from './browser.mjs';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
await mkdir('artifacts/games', {recursive:true});
const browser=await launchBrowser();
const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
const errors=[]; page.on('pageerror',e=>errors.push(e.message)); page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const point=id=>page.evaluate(id=>window.__roomDebug.objects().find(o=>o.id===id),id);
async function click(id){await frame();const p=await point(id);await page.mouse.click(p.x,p.y);}
async function view(id){await page.locator(`[data-view="${id}"]`).click();await frame();}
async function lookUp(amount){await page.locator('#room').focus();await page.mouse.move(1000,650);await page.mouse.down();await page.mouse.move(1000,650-amount,{steps:12});await page.mouse.up();await frame();}
try {
  await page.goto('http://127.0.0.1:5173/');await page.locator('#loading').waitFor({state:'hidden'});
  for(let i=0;i<3;i++)await page.locator('#story-next').click();await page.locator('#welcome').waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>window.__roomDebug.objects().filter(o=>o.id.startsWith('memory-photo-')).length),17);
  await page.screenshot({path:'artifacts/games/room.png'});
  await view('desk');await click('laptop');await page.locator('.desktop-icon').first().waitFor();
  assert.equal(await page.locator('.desktop-icon').count(),4);
  await page.screenshot({path:'artifacts/games/desktop.png'});
  for(const [id,title]of [['temple-run','Temple Run'],['jetpack-joyride','Jetpack Joyride'],['fruit-ninja','Fruit Ninja'],['subway-surfers','Subway Surfers']]) {
    await page.locator(`[data-game="${id}"]`).click();assert.equal(await page.locator('.game-window h3').innerText(),title);assert.ok((await page.locator('.game-window-body p').first().innerText()).length>100);
    assert.ok(await page.locator('.game-window-body img').evaluate(n=>n.complete&&n.naturalWidth>0));
    await page.locator('.game-window-bar button').press('Enter');await page.locator('.game-window').waitFor({state:'detached'});
  }
  await page.keyboard.press('Escape');await lookUp(150);await page.screenshot({path:'artifacts/games/south-wall.png'});
  const p=await point('memory-photo-6');await page.mouse.click(p.x,p.y);assert.match(await page.locator('#detail-tag').innerText(),/MOM’S WALL/);await page.keyboard.press('Escape');
  const before=await page.evaluate(()=>window.__roomDebug.objectPositions().find(o=>o.id==='memory-photo-6').world);
  await page.mouse.move(p.x,p.y);await page.mouse.down();await page.mouse.move(p.x+35,p.y+15,{steps:8});await page.mouse.up();
  const after=await page.evaluate(()=>window.__roomDebug.objectPositions().find(o=>o.id==='memory-photo-6').world);assert.equal(before[2],after[2]);assert.ok(Math.abs(before[0]-after[0])>.01);
  await view('collection');await page.screenshot({path:'artifacts/games/east-wall.png'});
  await view('bed');await page.screenshot({path:'artifacts/games/west-wall.png'});
  for(const width of [390,320]) {
    await page.setViewportSize({width,height:844});await view('desk');await click('laptop');
    await page.locator('[data-game="subway-surfers"]').click();await page.screenshot({path:`artifacts/games/mobile-${width}.png`});
    assert.ok(await page.locator('.game-window').evaluate(n=>{const r=n.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth;}));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    await page.locator('.game-window-bar button').click();await page.keyboard.press('Escape');
  }
  assert.deepEqual(errors,[]);console.log('All four game introductions, keyboard return, 17 cropped wall prints, wall-photo click/drag, and 390/320px layouts passed.');
} finally {await browser.close();}
