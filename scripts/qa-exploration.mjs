import { launchBrowser } from './browser.mjs';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';

await mkdir('artifacts/exploration', { recursive: true });
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', hasTouch: true });
const errors = []; page.on('pageerror', e => errors.push(e.message));
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
const state = () => page.evaluate(() => window.__roomDebug.snapshot());
const object = id => page.evaluate(id => window.__roomDebug.objects().find(x => x.id === id), id);
const position = id => page.evaluate(id => window.__roomDebug.objectPositions().find(x => x.id === id).world, id);
const close = () => page.keyboard.press('Escape');
async function view(id) { await page.locator(`[data-view="${id}"]`).click(); await page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))); }
async function click(id) { const point = await object(id); await page.mouse.click(point.x, point.y); }
async function begin() { for (let i = 0; i < 3; i++) await page.locator('#story-next').click(); await page.locator('#welcome').waitFor({ state: 'hidden' }); }
async function drag(id, dx, dy) {
  const point = await object(id), before = await position(id), yaw = (await state()).yaw;
  await page.mouse.move(point.x, point.y); await page.mouse.down(); await page.mouse.move(point.x + dx, point.y + dy, { steps: 10 }); await page.mouse.up();
  const after = await position(id);
  assert.ok(Math.hypot(...after.map((x, i) => x - before[i])) > .01, `${id} really moves`);
  assert.equal((await state()).yaw, yaw, 'dragging an object does not rotate the view');
  assert.equal(await page.locator('#modal-backdrop').isVisible(), false, 'dragging is not a click');
}
try {
  await page.route('**/iframe_api',route=>route.fulfill({contentType:'text/javascript',body:'window.YT={Player:class{constructor(host){this.frame=document.createElement("iframe");host.replaceWith(this.frame);}getIframe(){return this.frame;}pauseVideo(){}destroy(){this.frame.remove();}}};window.onYouTubeIframeAPIReady();'}));
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded' }); await page.locator('#loading').waitFor({ state: 'hidden' });
  await page.evaluate(() => document.fonts.ready);
  assert.ok(await page.evaluate(() => document.fonts.check('80px "Berkshire Swash"') && document.fonts.check('16px DotGothic16')));
  assert.ok(await page.evaluate(() => [...document.fonts].every(font => ['Berkshire Swash', 'DotGothic16'].includes(font.family.replaceAll("'", '')))));
  const frame = await page.locator('.story-book').boundingBox(); assert.equal(Math.round(frame.width), 800); assert.equal(Math.round(frame.height), 700);
  assert.equal(await page.locator('[data-story-page]:visible').count(), 1);
  assert.equal(await page.locator('.story-new-message, #plan-toggle, #guides-toggle, #interaction-guides, #guide-note, #hover-label').count(), 0);
  assert.equal((await state()).entered, false); await page.keyboard.press('w'); assert.equal((await state()).entered, false);
  await page.locator('#story-next').click(); assert.match(await page.locator('[data-story-page="1"]').innerText(), /You’re a kid.*mom’s childhood bedroom/s);
  await page.locator('#story-back').click(); assert.equal((await state()).storyPage, 0);
  for (let i = 0; i < 2; i++) await page.locator('#story-next').click();
  assert.match(await page.locator('[data-story-page="2"]').innerText(), /No to-do list/);
  await page.locator('#story-next').focus(); await page.keyboard.press('Tab'); assert.ok(await page.locator('#story-back').evaluate(n => n === document.activeElement));
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Enter'); await page.locator('#welcome').waitFor({ state: 'hidden' });
  assert.equal((await state()).position[1], 1.12);
  const dock = await page.locator('.view-dock').boundingBox(); assert.ok(dock.x > 1300 && dock.width < 90);
  assert.ok(await page.locator('.movement-note .key').first().evaluate(n => n.getBoundingClientRect().width >= 35));
  await page.screenshot({ path: 'artifacts/exploration/room.png' });
  // The bag is available immediately; no music, message, route or photo gates.
  await click('bag'); await page.locator('[data-explore="pack"][data-id="camera"]').click(); assert.deepEqual((await state()).exploring.packed, ['camera']);
  await page.locator('[data-explore="pack"][data-id="camera"]').click(); await close();
  await view('desk'); await click('phone'); assert.match(await page.locator('.phone-chat').innerText(), /Sarah & Mom/); assert.equal(await page.locator('[data-task="reply"]').count(), 0); await close();
  await click('flyer'); await page.locator('[data-task="mallFloor"][data-id="4F"]').click(); await page.locator('[data-task="inspectPlace"][data-id="cinema"]').click(); assert.match(await page.locator('.mall-shop-detail').innerText(), /Saturday Cinema/); assert.equal(await page.locator('[data-task="destination"]').count(), 0); await close();
  await click('foldedMap'); await page.locator('[data-explore="future"]').click(); assert.equal(await page.locator('[data-extension="green"]').getAttribute('stroke-dasharray'), 'none'); await close();
  await click('camera'); await page.locator('.ccd-photo').waitFor(); await close(); assert.equal(await page.locator('#capture,#photo-mode,#flash').count(),0);
  for (const id of ['phone', 'foldedMap', 'camera', 'laptop']) await drag(id, 48, 8);
  await page.screenshot({ path: 'artifacts/exploration/moved-desk.png' });
  await view('bed'); await click('player'); await page.locator('[data-explore="song"][data-id="feeling"]').click(); assert.equal((await state()).exploring.song, 'feeling'); await close();
  await click('headphones'); assert.ok(await page.locator('#listening-volume').isVisible()); assert.equal(await page.locator('a[href*=youtube]').count(),0); await close();
  await view('room'); await page.locator('#room').focus(); const before = (await state()).position; await page.keyboard.down('w'); await page.waitForTimeout(350); await page.keyboard.up('w'); assert.ok(Math.hypot((await state()).position[0] - before[0], (await state()).position[2] - before[2]) > .1); assert.equal((await state()).canWalk, true);
  await page.reload(); await page.locator('#loading').waitFor({ state: 'hidden' }); assert.equal((await state()).storyPage, 0); assert.equal((await state()).exploring.song, null);
  console.log('Paged role/story, kid height, no hints/tasks, optional objects, actual dragging, WASD and fresh refresh passed.');
  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 }); await page.reload(); await page.locator('#loading').waitFor({ state: 'hidden' });
    for (let i = 0; i < 3; i++) { assert.ok(await page.locator('#story-next').isVisible()); assert.ok(await page.locator('#welcome').evaluate(n => n.scrollWidth <= n.clientWidth)); await page.screenshot({ path: `artifacts/exploration/${width}-page-${i}.png` }); await page.locator('#story-next').tap(); }
    await page.locator('#welcome').waitFor({ state: 'hidden' }); assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    const keys = await page.locator('.movement-note').boundingBox(), dock = await page.locator('.view-dock').boundingBox(); assert.ok(dock.y + dock.height <= keys.y, 'right views do not cover WASD');
    await page.screenshot({ path: `artifacts/exploration/${width}-room.png` });
  }
  assert.deepEqual(errors, []); console.log('320px / 390px story navigation, room controls and browser errors passed.');
} finally { await browser.close(); }
