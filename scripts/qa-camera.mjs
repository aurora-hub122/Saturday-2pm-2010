import { launchBrowser } from './browser.mjs';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
await mkdir('artifacts/camera',{recursive:true});
const browser=await launchBrowser(),page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
page.setDefaultTimeout(20000);
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
async function openCamera(){await page.locator('[data-view="desk"]').click();await frame();const p=await page.evaluate(()=>window.__roomDebug.objects().find(o=>o.id==='camera'));await page.mouse.click(p.x,p.y);await page.locator('.ccd-photo').waitFor();}
try{
  await page.goto('http://127.0.0.1:5173/');await page.locator('#loading').waitFor({state:'hidden'});for(let i=0;i<3;i++)await page.locator('#story-next').click();await page.locator('#welcome').waitFor({state:'hidden'});await openCamera();
  await page.screenshot({path:'artifacts/camera/desktop.png'});
  const photos=[];
  for(let i=0;i<24;i++){
    assert.equal(await page.locator('.ccd-photo-number').innerText(),`Photo ${i+1} of 24`);
    const photo=await page.locator('.ccd-photo').evaluate(async n=>{await n.decode();return{src:n.src,caption:n.alt,width:n.naturalWidth,height:n.naturalHeight};});
    assert.ok(photo.width>200&&photo.height>200);photos.push(photo);await page.locator('[data-camera-action="next"]').click();
  }
  assert.equal(new Set(photos.map(p=>p.src)).size,24);assert.equal(await page.locator('.ccd-photo-number').innerText(),'Photo 1 of 24');
  await page.keyboard.press('ArrowLeft');assert.equal(await page.locator('.ccd-photo-number').innerText(),'Photo 24 of 24');await page.keyboard.press('Home');assert.equal(await page.locator('.ccd-photo-number').innerText(),'Photo 1 of 24');await page.keyboard.press('End');assert.equal(await page.locator('.ccd-photo-number').innerText(),'Photo 24 of 24');
  await page.locator('[data-camera-action="display"]').click();assert.equal(await page.locator('.ccd-osd').count(),0);await page.locator('[data-camera-action="info"]').click();assert.equal(await page.locator('.ccd-osd').count(),2);assert.match(await page.locator('.ccd-osd-bottom').innerText(),/Cold drinks/);
  await page.locator('[data-camera-action="menu"]').click();assert.ok(await page.locator('.ccd-card-menu').isVisible());await page.locator('.ccd-card-menu button').click();assert.ok(await page.locator('.ccd-photo').isVisible());
  const sheet=await page.evaluate(async photos=>{const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=1120;const c=canvas.getContext('2d');c.fillStyle='#faf3e9';c.fillRect(0,0,1200,1120);for(let i=0;i<photos.length;i++){const img=new Image();img.src=photos[i].src;await img.decode();const x=(i%6)*200,y=Math.floor(i/6)*280;c.fillStyle='#28242c';c.fillRect(x+8,y+8,184,225);const scale=Math.min(184/img.width,225/img.height);c.drawImage(img,x+100-img.width*scale/2,y+120-img.height*scale/2,img.width*scale,img.height*scale);c.fillStyle='#78566d';c.font='12px DotGothic16';c.fillText(`${i+1}. ${photos[i].caption}`,x+8,y+253,184);}return canvas.toDataURL('image/png').split(',')[1];},photos);await writeFile('artifacts/camera/contact-sheet.png',Buffer.from(sheet,'base64'));
  for(const width of [390,320]){
    await page.setViewportSize({width,height:844});await page.keyboard.press('Home');await page.screenshot({path:`artifacts/camera/mobile-${width}.png`});
    assert.ok(await page.locator('.ccd-camera').evaluate(n=>{const r=n.getBoundingClientRect();return r.x>=0&&r.right<=innerWidth;}));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    const screen=await page.locator('.ccd-display').boundingBox();await page.mouse.move(screen.x+screen.width*.8,screen.y+screen.height*.5);await page.mouse.down();await page.mouse.move(screen.x+screen.width*.2,screen.y+screen.height*.5,{steps:8});await page.mouse.up();assert.equal(await page.locator('.ccd-photo-number').innerText(),'Photo 2 of 24');
    await page.locator('[data-camera-action="previous"]').click();assert.equal(await page.locator('.ccd-photo-number').innerText(),'Photo 1 of 24');
  }
  await page.keyboard.press('Escape');assert.equal(await page.locator('#modal-backdrop').isVisible(),false);
  await page.setViewportSize({width:1440,height:1000});await page.reload();await page.locator('#loading').waitFor({state:'hidden'});for(let i=0;i<3;i++)await page.locator('#story-next').click();await page.locator('#welcome').waitFor({state:'hidden'});await openCamera();assert.equal(await page.locator('.ccd-photo-number').innerText(),'Photo 1 of 24');
  assert.deepEqual(errors,[]);console.log('24 unique split photos, previous/next wrap, arrow/Home/End keys, display/caption/menu, swipe, 320/390px layouts and fresh reload passed.');
}finally{await browser.close();}
