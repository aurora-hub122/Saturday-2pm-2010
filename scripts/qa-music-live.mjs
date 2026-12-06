import assert from 'node:assert/strict';
import {launchBrowser} from './browser.mjs';
import {mkdir,readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
await mkdir('artifacts/cozy',{recursive:true});
const browser=await launchBrowser(),page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
try{
 const appURL=process.env.PUBLIC_ORIGIN_TEST?'https://aurora-hub122.github.io/Saturday-2pm-2010/':process.env.ROOM_URL||'http://127.0.0.1:5173/';
 if(process.env.PUBLIC_ORIGIN_TEST){const root=fileURLToPath(new URL('../dist/',import.meta.url));await page.route(appURL+'**',async route=>{const relative=new URL(route.request().url()).pathname.replace('/Saturday-2pm-2010/','')||'index.html';try{let body=await readFile(path.join(root,relative));if(relative==='src/main.js')body=Buffer.from(body.toString().replace("if (['localhost', '127.0.0.1'].includes(location.hostname))",'if (true)'));const ext=path.extname(relative),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.woff2':'font/woff2','.svg':'image/svg+xml'};await route.fulfill({body,contentType:types[ext]||'application/octet-stream'});}catch{await route.abort();}});}
 await page.goto(appURL);await page.locator('#loading').waitFor({state:'hidden'});for(let i=0;i<3;i++)await page.locator('#story-next').click();await page.locator('#welcome').waitFor({state:'hidden'});
 await page.locator('[data-view=bed]').click();await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const p=await page.evaluate(()=>window.__roomDebug.objects().find(o=>o.id==='player'));await page.mouse.click(p.x,p.y);for(const id of ['feeling','closer','balloon','letsgo']){console.log('Song',id);await page.locator(`[data-id=${id}]`).click();
 for(let i=0;i<20;i++){await page.waitForTimeout(3000);for(const f of page.frames().filter(f=>/youtube.com\/embed/.test(f.url()))){const skip=f.locator('.ytp-ad-skip-button,.ytp-ad-skip-button-modern');if(await skip.first().isVisible().catch(()=>false))await skip.first().click().catch(()=>{});}const s=await page.evaluate(()=>({status:document.querySelector('#music-status')?.textContent,...window.__roomDebug.snapshot().music}));console.log(JSON.stringify(s));if(['playing','error','blocked'].includes(s.state))break;}
 assert.equal(await page.evaluate(()=>window.__roomDebug.snapshot().music.state),'playing',id+' plays on the page');
 if(id==='feeling'){await page.locator('#listening-volume').fill('0.31');await page.waitForFunction(()=>window.__roomDebug.snapshot().music.playerVolume===31);await page.locator('[data-explore=musicToggle]').click();await page.waitForFunction(()=>window.__roomDebug.snapshot().music.state==='paused');await page.locator('[data-explore=musicToggle]').click();await page.waitForFunction(()=>window.__roomDebug.snapshot().music.state==='playing');console.log('Live volume, pause and resume passed.');}
 await page.locator('.music-video-frame').scrollIntoViewIfNeeded();await page.screenshot({path:'artifacts/cozy/live-music.png'});
 const frames=page.frames().filter(f=>/youtube/.test(f.url()));for(const frame of frames){console.log('Provider frame',frame.url());console.log((await frame.locator('body').innerText().catch(()=>'' )).slice(0,170));}
 }
 console.log('Open tabs:',page.context().pages().length);
}finally{await browser.close();}
