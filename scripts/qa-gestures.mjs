import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {launchBrowser} from './browser.mjs';
await mkdir('artifacts/gesture',{recursive:true});
const base=process.env.ROOM_URL||'http://127.0.0.1:5173/';
const browser=await launchBrowser(),page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
page.setDefaultTimeout(45000);const errors=[],requests=[];page.on('pageerror',e=>errors.push(e.message));page.context().on('request',r=>requests.push(r.url()));
const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const state=()=>page.evaluate(()=>window.__roomDebug.workshop());
const count=async()=>((await state()).pieces.filter(p=>p.placed).length);
async function open(){await frame();const p=await page.evaluate(()=>window.__roomDebug.objects().find(o=>o.id==='starWarsLego'));await page.mouse.click(p.x,p.y);await page.locator('.lego-workshop').waitFor();await frame();}
try{
 if(!['localhost','127.0.0.1'].includes(new URL(base).hostname))await page.route('**/src/main.js',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace("if (['localhost', '127.0.0.1'].includes(location.hostname))",'if (true)')});});
 await page.route('**/gesture-fixture/*.jpg',async route=>route.fulfill({contentType:'image/jpeg',body:await readFile(new URL('../tests/fixtures/'+(route.request().url().includes('fist')?'fist.jpg':'right-hands.jpg'),import.meta.url))}));
 await page.addInitScript(()=>{
   window.__cameraTest={calls:0,mode:'fixture',image:'fist'};
   navigator.mediaDevices.getUserMedia=async()=>{
     const t=window.__cameraTest;t.calls++;
     if(t.mode==='deny')throw new DOMException('Denied','NotAllowedError');
     if(t.mode==='pending')return new Promise(resolve=>{t.resolve=resolve;});
     const fist=new Image(),palm=new Image();fist.src=new URL('gesture-fixture/fist.jpg',location.href);palm.src=new URL('gesture-fixture/right-hands.jpg',location.href);await Promise.all([fist.decode(),palm.decode()]);
     const c=document.createElement('canvas');c.width=640;c.height=480;const ctx=c.getContext('2d');
     const draw=()=>{const img=t.image==='fist'?fist:palm;ctx.fillStyle='#eee';ctx.fillRect(0,0,640,480);const scale=Math.min(640/img.width,480/img.height);if(t.image==='palm'){const width=img.width/2;const fit=Math.min(640/width,480/img.height);ctx.drawImage(img,width,0,width,img.height,(640-width*fit)/2,(480-img.height*fit)/2,width*fit,img.height*fit);}else ctx.drawImage(img,(640-img.width*scale)/2,(480-img.height*scale)/2,img.width*scale,img.height*scale);};
     draw();t.timer=setInterval(draw,66);const stream=c.captureStream(15);t.stream=stream;return stream;
   };
 });
 await page.goto(base);await page.locator('#loading').waitFor({state:'hidden'});for(let i=0;i<3;i++)await page.locator('#story-next').click();await page.locator('#welcome').waitFor({state:'hidden'});await open();
 assert.match(await page.locator('.workshop-intro').innerText(),/as a kid, but never finished/);assert.equal(await page.locator('.gesture-step svg').count(),2);assert.match(await page.locator('[data-pose=Closed_Fist]').innerText(),/Pick up a brick/);assert.match(await page.locator('[data-pose=Open_Palm]').innerText(),/Snap it onto the ship/);assert.equal(await page.evaluate(()=>window.__cameraTest.calls),0);assert.equal(requests.some(u=>/gesture-recognizer|vision_bundle|\.wasm/.test(u)),false,'no ML assets before enabling camera');
 await page.locator('[data-piece="0"]').click();assert.equal((await state()).held,0);await page.locator('[data-build=place]').click();assert.equal(await count(),1);await page.locator('[data-build=reset]').click();assert.equal(await count(),0);
 await page.locator('#start-hands').click();await page.waitForFunction(()=>window.__roomDebug.workshop().camera==='running');
 await page.waitForFunction(()=>window.__roomDebug.workshop().held!==null);const held=(await state()).held;await page.waitForTimeout(700);assert.equal((await state()).held,held,'holding a fist does not grab more than one piece');
 assert.match(await page.locator('#gesture-name').innerText(),/Fist/);assert.equal(await page.locator('.lego-workshop').getAttribute('data-gesture'),'Closed_Fist');await page.evaluate(()=>window.__cameraTest.image='palm');await page.waitForFunction(()=>window.__roomDebug.workshop().pieces.some(p=>p.placed));assert.equal(await count(),1);await page.waitForTimeout(700);assert.equal(await count(),1,'an open palm does not place repeatedly');
 assert.equal(await page.locator('.lego-workshop').getAttribute('data-gesture'),'Open_Palm');await page.screenshot({path:'artifacts/gesture/recognized-palm.png'});await page.evaluate(()=>window.__cameraTest.image='fist');await page.waitForFunction(()=>window.__roomDebug.workshop().held!==null);await page.locator('#stop-hands').click();assert.equal((await state()).held,null);assert.equal((await state()).camera,'off');assert.equal(await page.evaluate(()=>window.__cameraTest.stream.getTracks().every(t=>t.readyState==='ended')),true);
 await page.evaluate(()=>{window.__cameraTest.mode='deny';clearInterval(window.__cameraTest.timer);});await page.locator('#start-hands').click();await page.waitForFunction(()=>window.__roomDebug.workshop().camera==='error');assert.match(await page.locator('#hand-status').innerText(),/permission was denied/);await page.locator('[data-piece="1"]').click();await page.locator('[data-build=place]').click();assert.equal(await count(),2,'mouse controls still work after permission denial');
 // A permission prompt resolving after Stop must never leave a camera running.
 await page.evaluate(()=>window.__cameraTest.mode='pending');await page.locator('#start-hands').click();await page.locator('#stop-hands').click();await page.evaluate(()=>{const stream=document.createElement('canvas').captureStream(10);window.__cameraTest.late=stream;window.__cameraTest.resolve(stream);});await frame();assert.equal(await page.evaluate(()=>window.__cameraTest.late.getTracks().every(t=>t.readyState==='ended')),true);
 await page.evaluate(()=>window.__cameraTest.mode='fixture');await page.locator('#start-hands').click();await page.waitForFunction(()=>window.__roomDebug.workshop().camera==='running');await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));assert.equal((await state()).camera,'off');assert.equal((await state()).active,true);assert.equal(await page.evaluate(()=>window.__cameraTest.stream.getTracks().every(t=>t.readyState==='ended')),true);await page.locator('#start-hands').click();await page.waitForFunction(()=>window.__roomDebug.workshop().camera==='running');await page.keyboard.press('Escape');assert.equal((await state()).active,false);assert.equal(await page.evaluate(()=>window.__cameraTest.stream.getTracks().every(t=>t.readyState==='ended')),true);
 await open();assert.equal(await count(),2,'pieces stay assembled when returning to the room');await page.locator('[data-build=reset]').click();assert.equal(await count(),0);
 for(const width of [390,320]){await page.setViewportSize({width,height:844});await frame();assert.equal(await page.locator('#detail').evaluate(n=>n.scrollWidth>n.clientWidth),false);assert.ok((await page.locator('#lego-canvas').screenshot()).length>6000,'the model is drawn after resizing');await page.screenshot({path:`artifacts/gesture/workshop-${width}.png`});}
 assert.equal(requests.every(u=>new URL(u).origin===new URL(base).origin),true,'frames and model stay on the site');assert.deepEqual(errors,[]);console.log('Real MediaPipe worker recognized official fist/palm images; debounced grab/place, mouse fallback, permission denial, late permission cleanup, stop/close, shared 3D state and mobile layouts passed.');
}catch(error){console.log('Workshop state:',await state().catch(()=>null));console.log('Hand status:',await page.locator('#hand-status').innerText().catch(()=>''));console.log('Errors:',errors);await page.screenshot({path:'artifacts/gesture/failure.png'});throw error;}
finally{await page.evaluate(()=>clearInterval(window.__cameraTest?.timer)).catch(()=>{});await browser.close();}
