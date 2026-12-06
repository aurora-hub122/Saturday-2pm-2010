import { launchBrowser } from './browser.mjs';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
await mkdir('artifacts/seating',{recursive:true});
const browser=await launchBrowser();
const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
const state=()=>page.evaluate(()=>window.__roomDebug.snapshot());
const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const point=id=>page.evaluate(id=>window.__roomDebug.objects().find(o=>o.id===id),id);
const position=id=>page.evaluate(id=>window.__roomDebug.objectPositions().find(o=>o.id===id).world,id);
async function click(id){await frame();const p=await point(id);assert.ok(p.visible&&p.x>0&&p.x<1440&&p.y>0&&p.y<1000,`${id} is in view: ${JSON.stringify(p)}`);await page.mouse.click(p.x,p.y);await frame();}
async function view(id){await page.locator(`[data-view="${id}"]`).click();await frame();}
async function face(id){const p=await position(id),s=await state(),yaw=Math.atan2(-(p[0]-s.position[0]),-(p[2]-s.position[2]));const delta=Math.atan2(Math.sin(yaw-s.yaw),Math.cos(yaw-s.yaw));if(Math.abs(delta)<.03)return;await page.locator('#room').focus();const key=delta>0?'ArrowLeft':'ArrowRight';await page.keyboard.down(key);try{await page.waitForFunction(yaw=>Math.abs(Math.atan2(Math.sin(yaw-window.__roomDebug.snapshot().yaw),Math.cos(yaw-window.__roomDebug.snapshot().yaw)))<.035,yaw,{timeout:10000});}finally{await page.keyboard.up(key);}await frame();}
try{
  await page.goto('http://127.0.0.1:5173/');await page.locator('#loading').waitFor({state:'hidden'});for(let i=0;i<3;i++)await page.locator('#story-next').click();await page.locator('#welcome').waitFor({state:'hidden'});
  await view('desk');await face('swivelChair');const standing=(await state()).position,rotation=(await state()).chairRotation;await click('swivelChair');assert.equal((await state()).seated,'swivelChair');assert.equal((await state()).chairRotation,rotation);assert.equal(await page.locator('#modal-backdrop').isVisible(),false);
  await page.screenshot({path:'artifacts/seating/desk-seated.png'});
  for(const id of ['laptop','phone','camera','foldedMap','flyer']){await click(id);assert.equal(await page.locator('#modal-backdrop').isVisible(),true,id);await page.keyboard.press('Escape');assert.equal((await state()).seated,'swivelChair');}
  await page.locator('#stand-up').click();assert.equal((await state()).seated,null);assert.deepEqual((await state()).position,standing);assert.equal((await state()).canWalk,true);
  await view('bed');const bedPosition=await position('bed');await page.screenshot({path:'artifacts/seating/bed-side.png'});const bp=await point('bed');await page.mouse.move(bp.x,bp.y);await page.mouse.down();await page.mouse.move(bp.x+60,bp.y-20,{steps:10});await page.mouse.up();assert.deepEqual(await position('bed'),bedPosition);
  await view('bed');await click('bed');assert.equal((await state()).seated,'bed');assert.ok((await state()).position[1]>1.3);await page.screenshot({path:'artifacts/seating/bed-seated.png'});
  await click('player');assert.ok(await page.locator('.song-list').isVisible());await page.keyboard.press('Escape');assert.equal((await state()).seated,'bed');await click('headphones');await page.keyboard.press('Escape');
  await page.locator('#room').focus();await page.keyboard.press('w');assert.equal((await state()).seated,null);assert.equal((await state()).position[1],1.12);assert.equal((await state()).canWalk,true);assert.deepEqual(await position('bed'),bedPosition);
  await view('bed');await click('bed');await page.keyboard.press('Escape');assert.equal((await state()).seated,null);assert.equal((await state()).canWalk,true);
  await view('bed');await click('bed');await view('collection');assert.equal((await state()).seated,null);assert.equal((await state()).position[1],1.12);
  for(const width of [390,320]) {
    await page.setViewportSize({width,height:844});await view('bed');await click('bed');
    const clear=await page.locator('#stand-up').evaluate(n=>{const a=n.getBoundingClientRect(), b=document.querySelector('.movement-note').getBoundingClientRect(),c=document.querySelector('.view-dock').getBoundingClientRect(),d=document.querySelector('#map-toggle').getBoundingClientRect();const overlap=r=>a.x<r.right&&a.right>r.x&&a.y<r.bottom&&a.bottom>r.y;return a.x>=0&&a.right<=innerWidth&&![b,c,d].some(overlap);});assert.ok(clear,`stand control clear at ${width}px`);
    await page.screenshot({path:`artifacts/seating/mobile-${width}.png`});await page.locator('#stand-up').click();assert.equal((await state()).canWalk,true);
  }
  await page.setViewportSize({width:1440,height:1000});
  await page.emulateMedia({reducedMotion:'no-preference'});await page.reload();await page.locator('#loading').waitFor({state:'hidden'});for(let i=0;i<3;i++)await page.locator('#story-next').click();await page.locator('#welcome').waitFor({state:'hidden'});await view('bed');await page.waitForFunction(()=>window.__roomDebug.snapshot().pathLength===0);await frame();await page.waitForTimeout(1400);await click('bed');assert.equal((await state()).seatTransition,true);await page.waitForFunction(()=>!window.__roomDebug.snapshot().seatTransition);assert.equal((await state()).seated,'bed');assert.ok((await state()).position.every(Number.isFinite));
  assert.deepEqual(errors,[]);console.log('Chair and bed seating, all five desk interactions, bed music/headphones, fixed bed, stand button/WASD/Escape/corner navigation, collision-safe return and smooth transition passed.');
}finally{await browser.close();}
