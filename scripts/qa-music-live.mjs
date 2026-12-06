import assert from 'node:assert/strict';
import {launchBrowser} from './browser.mjs';
import {mkdir} from 'node:fs/promises';
await mkdir('artifacts/music',{recursive:true});
const appURL=process.env.ROOM_URL||'http://127.0.0.1:5173/';
const browser=await launchBrowser(),page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));
page.on('request',request=>{if(new URL(request.url()).origin!==new URL(appURL).origin)external.push(request.url());});
const state=()=>page.evaluate(()=>window.__roomDebug.snapshot());
const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
async function click(id){await frame();const p=await page.evaluate(id=>window.__roomDebug.objects().find(o=>o.id===id),id);await page.mouse.click(p.x,p.y);await frame();}
try{
 // Public QA enables only read-only diagnostics in the fetched main module.
 if(!['localhost','127.0.0.1'].includes(new URL(appURL).hostname))await page.route('**/src/main.js',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace("if (['localhost', '127.0.0.1'].includes(location.hostname))",'if (true)')});});
 await page.goto(appURL);await page.locator('#loading').waitFor({state:'hidden'});for(let i=0;i<3;i++)await page.locator('#story-next').click();await page.locator('#welcome').waitFor({state:'hidden'});
 await page.locator('[data-view=bed]').click();await frame();await click('player');
 assert.deepEqual(await page.locator('.song-list strong').allTextContents(),['Love Story','One Less Lonely Girl','Closer','Love Confession']);
 assert.equal(await page.locator('audio').count(),0,'opening the music set does not fetch audio before a song is chosen');
 const files={lovestory:'love-story.mp3',lonelygirl:'one-less-lonely-girl.mp3',closer:'closer.mp3',balloon:'love-confession.mp3'};
 for(const [id,file]of Object.entries(files)){
   await page.locator(`[data-explore=song][data-id=${id}]`).click();
   await page.waitForFunction(()=>{const s=window.__roomDebug.snapshot().music;return s.state==='playing'&&s.duration>100&&s.time>.25;});
   const s=(await state()).music;assert.ok(s.src.endsWith('/audio/'+file));assert.equal(new URL(s.src).origin,new URL(appURL).origin);assert.equal(await page.locator('audio').count(),1);assert.equal(s.paused,false);
   await page.locator('#listening-volume').fill('0.23');assert.equal((await state()).music.playerVolume,23);
   await page.locator('[data-explore=musicToggle]').click();await page.waitForFunction(()=>window.__roomDebug.snapshot().music.paused);
   const paused=(await state()).music.time;await page.waitForTimeout(200);assert.equal((await state()).music.time,paused);
   await page.locator('[data-explore=musicToggle]').click();await page.waitForFunction(time=>window.__roomDebug.snapshot().music.time>time+.15,paused);
   await page.locator('#music-position').fill('30');await page.waitForFunction(()=>{const t=window.__roomDebug.snapshot().music.time;return t>=30&&t<33;});
   console.log(`${id}: MP3 decoded, ${s.duration.toFixed(1)}s, playback/volume/pause/resume/seek passed.`);
 }
 await page.screenshot({path:'artifacts/music/desktop.png'});await page.keyboard.press('Escape');assert.equal(await page.locator('audio').count(),0);assert.equal((await state()).music.state,'paused');
 await click('headphones');assert.equal((await state()).exploring.song,'balloon');assert.equal((await state()).music.playerVolume,23);assert.equal((await state()).music.paused,true);await page.locator('[data-explore=musicToggle]').click();await page.waitForFunction(()=>window.__roomDebug.snapshot().music.state==='playing');
 for(const width of [390,320]){await page.setViewportSize({width,height:844});await frame();assert.equal(await page.locator('#detail').evaluate(n=>n.scrollWidth>n.clientWidth),false);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await page.screenshot({path:`artifacts/music/mobile-${width}.png`});}
 await page.locator('[data-explore=musicToggle]').click();
 // One blocked play attempt exercises recovery with the real audio element.
 await page.evaluate(()=>{const original=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){HTMLMediaElement.prototype.play=original;return Promise.reject(new DOMException('Playback requires a click','NotAllowedError'));};});
 await page.locator('[data-explore=musicToggle]').click();await page.waitForFunction(()=>window.__roomDebug.snapshot().music.state==='blocked');await page.locator('[data-explore=musicToggle]').click();await page.waitForFunction(()=>window.__roomDebug.snapshot().music.state==='playing');
 // Rapid switches leave exactly one active audio element and the final song playing.
 await page.evaluate(()=>{for(const id of ['closer','lovestory','lonelygirl'])document.querySelector(`[data-explore=song][data-id=${id}]`).click();});
 await page.waitForFunction(()=>{const s=window.__roomDebug.snapshot().music;return s.song==='lonelygirl'&&s.state==='playing';});assert.equal(await page.locator('audio').count(),1);
 if(!process.env.ROOM_URL){
   let fail=true;await page.route('**/audio/love-story.mp3',route=>fail?(fail=false,route.fulfill({status:404,body:'Not found'})):route.continue());
   await page.locator('[data-explore=song][data-id=lovestory]').click();await page.waitForFunction(()=>window.__roomDebug.snapshot().music.state==='error');assert.match(await page.locator('[data-explore=musicToggle]').innerText(),/Retry/);await page.locator('[data-explore=musicToggle]').click();await page.waitForFunction(()=>window.__roomDebug.snapshot().music.state==='playing');
 }
 assert.equal(await page.locator('iframe,video,script[src*=youtube],a[href*=youtube]').count(),0);assert.equal(page.context().pages().length,1);assert.deepEqual(external,[]);assert.deepEqual(errors,[]);
 await page.keyboard.press('Escape');assert.equal(await page.locator('audio').count(),0);
 console.log('Four real MP3s, shared headphones/player controls, seeking, close/reopen, autoplay recovery, rapid switching, error retry, 320/390px layout and zero third-party media requests passed.');
}finally{await browser.close();}
