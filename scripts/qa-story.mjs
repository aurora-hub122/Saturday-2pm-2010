import { launchBrowser } from './browser.mjs';
import { mkdir, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

await mkdir('artifacts/story', { recursive: true });
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', hasTouch: true });
const errors = []; page.on('pageerror', error => errors.push(error.message));
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
const task = (name, id) => page.locator(`[data-task="${name}"]${id ? `[data-id="${id}"]` : ''}`);
const state = () => page.evaluate(() => window.__roomDebug.snapshot().tasks);
async function close() { await page.keyboard.press('Escape'); }
async function open(id) { await page.locator('#plan-toggle').click(); await task('open', id).click(); }
async function ready() { await page.waitForFunction(() => window.__roomDebug?.snapshot().ready, null, { timeout: 60000 }); }
try {
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded' }); await ready();
  assert.match(await page.locator('#welcome').innerText(), /SUMMER 2016/);
  assert.match(await page.locator('.story-lead').innerText(), /two o’clock.*Saturday.*2016/);
  assert.match(await page.locator('.story-lead').innerText(), /Sarah at Sunny Plaza at three/);
  assert.equal(await page.locator('.story-reminders li').count(), 3);
  await page.locator('#enter').focus(); await page.keyboard.press('Shift+Tab'); assert.equal(await page.locator('#enter').evaluate(n => n === document.activeElement), true);
  await page.screenshot({ path: 'artifacts/story/opening.png' });
  assert.equal(await page.locator('#welcome button').count(), 1); assert.equal(await page.locator('.story-invitation, .story-ticket, #start-message').count(), 0);
  await page.locator('#enter').click(); await open('phone'); assert.match(await page.locator('#detail-title').innerText(), /Sarah/);
  await task('reply', 'photo').click(); await close();
  await open('player'); await task('song', 'feeling').click(); await close();
  await open('headphones'); await task('headphones').click(); await close();
  await open('flyer'); await task('unfoldFlyer').click(); await task('mallFloor', '4F').click(); await task('destination', 'cinema').click(); await close();
  await open('foldedMap'); await task('unfoldMap').click(); const oldPath = await page.locator('.today-route').getAttribute('d');
  await task('previewRoute', 'riverside').click(); assert.notEqual(await page.locator('.today-route').getAttribute('d'), oldPath); assert.equal((await state()).route, null);
  await task('route', 'riverside').click(); assert.equal((await state()).route, 'riverside'); await close();
  await open('camera'); await task('compose').click(); const photoDownload = page.waitForEvent('download'); await page.locator('#photo-shutter').click(); await photoDownload;
  assert.equal((await state()).progress, 6);
  await open('bag'); assert.equal(await task('zip').isEnabled(), false);
  assert.match(await page.locator('.packing-list').innerText(), /Saturday Cinema/); assert.match(await page.locator('.packing-list').innerText(), /riverside/);
  await page.screenshot({ path: 'artifacts/story/before-packing.png' });
  await task('packAll').click(); assert.equal((await state()).packed.length, 6); await task('zip').click();
  assert.equal((await state()).progress, 7); assert.equal(await page.locator('.saturday-result').isVisible(), true);
  const manifest = await page.locator('.bag-manifest').innerText();
  for (const text of ['Saturday Cinema', 'The riverside walk', 'Can’t Stop the Feeling!', 'Justin Timberlake', '15:00', 'new camera']) assert.ok(manifest.includes(text), text);
  assert.equal(await page.locator('.bag-manifest li').count(), 6);
  assert.match(await page.locator('.saturday-poster svg title').textContent(), /Saturday Cinema.*riverside.*Feeling/);
  await page.screenshot({ path: 'artifacts/story/generated-bag.png' });
  const download = page.waitForEvent('download'); await task('postcard').click();
  const file = await download; assert.equal(file.suggestedFilename(), 'my-saturday-bag-2016.png'); await file.saveAs('artifacts/story/my-saturday-bag-2016.png');
  const png = await readFile('artifacts/story/my-saturday-bag-2016.png'); assert.equal(png.readUInt32BE(16), 1000); assert.equal(png.readUInt32BE(20), 1760); assert.ok(png.length > 30000);
  await close(); await open('foldedMap'); await task('previewRoute', 'bus12').click(); assert.equal((await state()).zipped, true, 'browsing a route does not invalidate a saved bag');
  await task('route', 'bus12').click(); assert.equal((await state()).zipped, false); assert.equal((await state()).packed.includes('foldedMap'), false); await close();
  await open('bag'); assert.equal(await page.locator('.saturday-result').count(), 0); await task('packAll').click(); await task('zip').click(); assert.match(await page.locator('.bag-manifest').innerText(), /Bus 12/);
  await close();
  // An old release's saved bag must not restore any tasks on the next visit.
  await page.evaluate(() => localStorage.setItem('saturday-afternoon-v1', JSON.stringify({version:1,song:'closer',reply:'soda'})));
  await page.reload(); await ready();
  assert.equal(await page.locator('#intro-progress').count(), 0);
  assert.equal(await page.locator('#enter').innerText(), 'Let’s get ready');
  const reset = await state(); assert.equal(reset.progress, 0); assert.equal(reset.song, null); assert.equal(reset.reply, null); assert.equal(reset.photoCount, 0); assert.deepEqual(reset.packed, []); assert.equal(reset.zipped, false);
  assert.equal(await page.evaluate(() => localStorage.getItem('saturday-afternoon-v1')), null);
  console.log('Summer story, Sarah, actual choices, packing gates, schoolbag PNG, regeneration and fresh refresh: passed');
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 }); await page.reload(); await ready();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.screenshot({ path: `artifacts/story/mobile-opening-${width}.png` }); await page.locator('#enter').click();
    await open('bag'); assert.ok(await page.locator('#detail').evaluate(n => n.scrollWidth <= n.clientWidth + 1));
    await page.screenshot({ path: `artifacts/story/mobile-bag-${width}.png` }); await close();
  }
  assert.deepEqual(errors, []); console.log('Mobile story and backpack at 320px / 390px, fresh tasks and browser errors: passed');
} finally { await browser.close(); }
