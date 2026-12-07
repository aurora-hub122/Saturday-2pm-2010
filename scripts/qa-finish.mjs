import assert from 'node:assert/strict';
import {launchBrowser} from './browser.mjs';
import {mkdir} from 'node:fs/promises';
await mkdir('artifacts/finish',{recursive:true});
const browser=await launchBrowser(),page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const state=()=>page.evaluate(()=>window.__roomDebug.snapshot());
async function click(id){await frame();const p=await page.evaluate(id=>window.__roomDebug.objects().find(o=>o.id===id),id);assert.ok(p.visible&&p.x>=0&&p.y>=0,`${id} is visible`);await page.mouse.click(p.x,p.y);await frame();}
async function view(id){await page.locator(`[data-view=${id}]`).click();await frame();}
try{
 await page.goto('http://127.0.0.1:5173/');await page.locator('#loading').waitFor({state:'hidden'});await page.evaluate(()=>document.fonts.ready);
 for(const width of [1440,390,320]){
   await page.setViewportSize({width,height:width===1440?1000:844});await frame();
   assert.ok(await page.locator('.console-dpad').isVisible());
   const styles=await page.evaluate(()=>({fonts:[...document.querySelectorAll('#story-title>span')].map(n=>getComputedStyle(n).fontSize),footer:getComputedStyle(document.querySelector('.story-pagination')).backgroundColor,border:getComputedStyle(document.querySelector('.story-pagination')).borderTopWidth,next:getComputedStyle(document.querySelector('#story-next')).backgroundColor}));
   assert.equal(new Set(styles.fonts).size,1,'all three title lines have the same type size');assert.equal(styles.footer,'rgba(0, 0, 0, 0)');assert.equal(styles.border,'0px');assert.notEqual(styles.next,'rgba(0, 0, 0, 0)');
   for(let i=0;i<3;i++){
     await frame();
     assert.match(await page.locator('.story-page:visible').evaluate(n=>getComputedStyle(n).backgroundImage),/galaxy-scrapbook/);
     assert.equal(await page.locator('#welcome').evaluate(n=>n.scrollWidth>n.clientWidth),false);
     assert.equal(await page.locator('.story-page:visible').evaluate(n=>n.scrollWidth>n.clientWidth),false,'story text stays inside the page');
     const clear=await page.locator('#story-next').evaluate(n=>{const a=n.getBoundingClientRect(),b=document.querySelector('.story-page-status').getBoundingClientRect(),book=document.querySelector('.story-book').getBoundingClientRect();return a.x>=book.x&&a.right<=book.right&&a.bottom<=book.bottom&&a.x>=b.right;});assert.ok(clear,`navigation fits at ${width}px`);
     await page.screenshot({path:`artifacts/finish/home-${width}-${i}.png`});if(i<2)await page.locator('#story-next').click();
   }
   await page.locator('#story-back').click();await page.locator('#story-back').click();
 }
 await page.setViewportSize({width:1440,height:1000});for(let i=0;i<3;i++)await page.locator('#story-next').click();await page.locator('#welcome').waitFor({state:'hidden'});
 const prints=await page.evaluate(()=>window.__roomDebug.prints());assert.ok(prints.length>=13);for(const print of prints)assert.ok(Math.abs(print.width/print.height-print.pixels[0]/print.pixels[1])<.00001,'prints preserve image proportions');assert.ok(prints.filter(p=>p.pixels[0]>=1024).length>=10,'bedside photos use full detail rather than tiny room crops');
 const lego=await page.evaluate(()=>window.__roomDebug.legoCorner());assert.equal(lego.loosePieces,12);assert.ok(lego.studs>100);assert.ok(lego.position[0]>.4&&lego.position[2]<-1.5);
 await page.screenshot({path:'artifacts/finish/window-corner.png'});await click('starWarsLego');assert.match(await page.locator('#detail-title').innerText(),/Star Wars LEGO.*progress/);assert.match(await page.locator('#detail-content').innerText(),/Millennium Falcon/);assert.ok(await page.locator('#lego-canvas').isVisible());await page.screenshot({path:'artifacts/finish/lego-details.png'});
 for(const width of [390,320]){await page.setViewportSize({width,height:844});await frame();assert.equal(await page.locator('#detail').evaluate(n=>n.scrollWidth>n.clientWidth),false);await page.screenshot({path:`artifacts/finish/lego-${width}.png`});}
 await page.keyboard.press('Escape');await page.setViewportSize({width:1440,height:1000});await view('bed');await page.screenshot({path:'artifacts/finish/bedside-posters.png'});
 // Walk across the textile edge: decoration does not create an invisible click barrier.
 const floor=await page.evaluate(()=>window.__roomDebug.floorPoint(-.2,-2.2));const hit=await page.evaluate(p=>window.__roomDebug.hitObject(p.x,p.y),floor);assert.notEqual(hit,'starWarsLego');
 await view('room');await click('starWarsLego');await page.keyboard.press('Escape');assert.equal((await state()).canWalk,true);
 assert.deepEqual(errors,[]);console.log('Handheld console cover, shared galaxy backgrounds, matching year size, distinct Next button, all three story pages at 1440/390/320px, proportional high-resolution prints and clickable unfinished LEGO/rug corner passed.');
}finally{await browser.close();}
