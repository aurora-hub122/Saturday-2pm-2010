import { launchBrowser } from './browser.mjs';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
await mkdir('artifacts/wardrobe', { recursive: true });
const browser = await launchBrowser(), page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
const errors = []; page.on('pageerror', e => errors.push(e.message)); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
const state = () => page.evaluate(() => window.__roomDebug.snapshot());
const point = id => page.evaluate(id => window.__roomDebug.objects().find(o => o.id === id), id);
const position = id => page.evaluate(id => window.__roomDebug.objectPositions().find(o => o.id === id).world, id);
async function frame() { await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); }
async function click(id) { await frame(); const p = await point(id); await page.mouse.click(p.x, p.y); }
async function hold(key, condition) { await page.keyboard.down(key); try { await page.waitForFunction(condition, null, { timeout: 7000 }); } finally { await page.keyboard.up(key); } }
try {
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded' }); await page.locator('#loading').waitFor({ state: 'hidden' });
  assert.match(await page.locator('#story-title').innerText(), /in 2016/); assert.equal(await page.locator('.retro-stickers > *').count(), 6);
  for (let i = 0; i < 3; i++) {
    const centered = await page.locator('#story-next b').evaluate(n => { const a = n.getBoundingClientRect(), b = n.querySelector('svg').getBoundingClientRect(); return Math.abs(a.x + a.width / 2 - b.x - b.width / 2) < 1 && Math.abs(a.y + a.height / 2 - b.y - b.height / 2) < 1; }); assert.ok(centered);
    if (i === 0) await page.screenshot({ path: 'artifacts/wardrobe/home.png' }); await page.locator('#story-next').click();
  }
  await page.locator('#welcome').waitFor({ state: 'hidden' });
  await click('window'); assert.equal((await state()).blindsOpen, true); await page.waitForTimeout(650); await click('window'); assert.equal((await state()).blindsOpen, false);
  await page.locator('[data-view="collection"]').click(); await frame();
  for (const id of ['collectible-doll-1', 'collectible-cd-frame']) {
    const before = await position(id), cabinet = await position('collection'), p = await point(id);
    await page.mouse.move(p.x, p.y); await page.mouse.down(); await page.mouse.move(p.x + 45, p.y - 12, { steps: 10 }); await page.mouse.up();
    const after = await position(id); assert.ok(Math.hypot(...after.map((v, i) => v - before[i])) > .01, id); assert.deepEqual(await position('collection'), cabinet);
  }
  await click('tv'); assert.match(await page.locator('.tv-still img').getAttribute('alt'), /supplied screenshot/); await page.locator('[data-action="tv"]').click(); assert.equal((await state()).tvOn, false); await page.locator('[data-action="tv"]').click(); assert.equal((await state()).tvOn, true); await page.keyboard.press('Escape');
  await page.locator('#room').focus(); await hold('ArrowRight', () => window.__roomDebug.snapshot().yaw < -3.14); await hold('a', () => window.__roomDebug.snapshot().position[0] > 1.12); await hold('w', () => window.__roomDebug.snapshot().position[2] > 2.45); await hold('ArrowLeft', () => window.__roomDebug.snapshot().yaw > -1.57);
  await click('wardrobeCurtain'); assert.equal((await state()).wardrobeOpen, true); await page.waitForTimeout(750); await page.screenshot({ path: 'artifacts/wardrobe/front-open.png' });
  const garmentPreviews = new Set();
  for (const [id, title] of [['yellow-tee','yellow'],['band-tee','charcoal'],['striped-top','striped'],['cropped-jacket','jacket'],['dark-bootcut','dark'],['ripped-jeans','distressed'],['stitched-jeans','stitched'],['schoolbag','schoolbag'],['purse','shoulder'],['tote','tote']]) {
    await click(`wardrobe-${id}`); assert.equal(await page.locator('#modal-backdrop').isVisible(), true, id); assert.match(await page.locator('#detail-title').innerText(), new RegExp(title)); await page.locator('.exhibit-preview img').evaluate(img => img.decode());
    if (!['schoolbag','purse','tote'].includes(id)) { garmentPreviews.add(await page.locator('.exhibit-preview img').getAttribute('src')); assert.equal(await page.locator('.clothing-details dt').count(),3); await page.screenshot({ path: `artifacts/wardrobe/${id}-detail.png` }); } await page.keyboard.press('Escape');
  }
  assert.equal(garmentPreviews.size, 7, 'Every garment has its own model preview');
  for (const [width,id] of [[390,'yellow-tee'],[320,'ripped-jeans']]) {
    await click(`wardrobe-${id}`);await page.setViewportSize({width,height:844});await frame();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    assert.ok(await page.locator('.clothing-details').evaluate(n=>{const r=n.getBoundingClientRect();return r.x>=0&&r.right<=innerWidth;}));
    assert.equal(await page.locator('.clothing-details dt').count(),3);
    await page.screenshot({path:`artifacts/wardrobe/mobile-${width}.png`});await page.keyboard.press('Escape');
    await page.setViewportSize({width:1440,height:1000});await frame();
  }
  await page.mouse.move(1220, 350); await page.mouse.down(); await page.mouse.move(1220, 245, { steps: 10 }); await page.mouse.up();
  await click('wardrobe-keepsake'); assert.match(await page.locator('#detail-title').innerText(), /teddy/); await page.keyboard.press('Escape');
  await click('wardrobeCurtain'); assert.equal((await state()).wardrobeOpen, false);
  assert.deepEqual(errors, []); console.log('Year and centered arrows, window open/close, individual dolls/objects, TV screenshot toggle, seven distinct garment previews/introductions, 320/390px clothing details, bags and curtain open/close passed.');
} finally { await browser.close(); }
