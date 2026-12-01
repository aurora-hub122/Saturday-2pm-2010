import { launchBrowser } from './browser.mjs';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';

await mkdir('artifacts/guides', { recursive: true });
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce', hasTouch: true });
const errors = []; page.on('pageerror', error => errors.push(error.message));
page.on('console', message => { if (/WebGL.*INVALID_|GL_INVALID_OPERATION|bad image data/.test(message.text())) errors.push(message.text()); });
const cue = id => page.locator(`[data-guide="${id}"]`);
const task = (type, id) => page.locator(`[data-task="${type}"]${id ? `[data-id="${id}"]` : ''}`);
const state = () => page.evaluate(() => window.__roomDebug.snapshot());
async function close() { await page.keyboard.press('Escape'); }
async function findNext(id) {
  await page.locator('#guide-find').click();
  await cue(id).waitFor({ state: 'visible' });
  await page.waitForFunction(id => { const item = window.__roomDebug.objects().find(item => item.id === id); return Math.abs(item.x - innerWidth / 2) < 20 && Math.abs(item.y - innerHeight / 2) < 20; }, id);
  const center = await page.evaluate(id => window.__roomDebug.objects().find(item => item.id === id), id);
  assert.ok(Math.abs(center.x - 720) < 20 && Math.abs(center.y - 500) < 20, 'Find frames the actual object');
  await cue(id).click();
  assert.equal(await page.locator('#modal-backdrop').isVisible(), true);
  assert.equal(await page.locator('#interaction-guides').isVisible(), false);
}

try {
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__roomDebug?.snapshot().ready);
  assert.equal(await page.locator('#interaction-guides').isVisible(), false);
  await page.locator('#enter').click(); await page.locator('#guide-note').waitFor({ state: 'visible' });
  const ids = await page.evaluate(() => window.__roomDebug.objects().map(item => item.id).sort());
  const contours = await page.evaluate(() => window.__roomDebug.contours());
  assert.deepEqual([...contours.ids].sort(), ids, 'all interactive objects are included in the mesh mask');
  assert.equal(contours.source, 'visible-mesh-silhouettes');
  assert.equal(await page.locator('#interaction-guides svg').count(), 0, 'no floating circle or ellipse overlays remain');
  assert.deepEqual((await page.locator('[data-guide]').evaluateAll(nodes => nodes.map(node => node.dataset.guide))).sort(), ids);
  assert.equal(await cue('door').isVisible(), false);
  assert.equal(await page.locator('.object-cue').evaluateAll(nodes => nodes.some(n => !n.hidden && getComputedStyle(n).opacity !== '0')), false, 'the resting room has no visible label clutter');
  await page.locator('#guide-dismiss').click();
  await page.evaluate(() => {
    const c = document.createElement('canvas'); c.width = innerWidth; c.height = innerHeight; const context = c.getContext('2d');
    context.drawImage(document.querySelector('#room'), 0, 0); window.outlinedPixels = context.getImageData(0, 0, c.width, c.height).data;
  });
  await page.locator('#guides-toggle').click(); await page.waitForTimeout(100);
  const changed = await page.evaluate(() => {
    const c = document.createElement('canvas'); c.width = innerWidth; c.height = innerHeight; const context = c.getContext('2d');
    context.drawImage(document.querySelector('#room'), 0, 0); const a = window.outlinedPixels, b = context.getImageData(0, 0, c.width, c.height).data;
    let changed = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]) > 6) changed++;
    return changed;
  });
  assert.ok(changed > 1000 && changed < 1440 * 1000 * .08, `contours affect a thin band of real canvas pixels, not filled objects (${changed} pixels)`);
  await page.locator('#guides-toggle').click();
  await page.reload(); await page.waitForFunction(() => window.__roomDebug?.snapshot().ready); await page.locator('#enter').click();
  await cue('window').waitFor({ state: 'visible' }); await cue('window').focus(); await page.keyboard.press('Enter'); assert.equal((await state()).blindsOpen, true);
  await findNext('phone'); await task('reply', 'photo').click(); await close();
  await findNext('player'); await task('song', 'closer').click(); await close();
  assert.match(await page.locator('#guide-next-title').textContent(), /headphones/);
  await findNext('headphones'); await task('headphones').click(); await close();
  assert.match(await page.locator('#guide-next-title').textContent(), /somewhere new/);
  await findNext('flyer'); await task('unfoldFlyer').click(); await task('destination', 'soda').click(); await close();
  await findNext('foldedMap'); await task('unfoldMap').click(); await task('route').click(); await close();
  await findNext('camera'); await task('compose').click();
  assert.equal(await page.locator('#interaction-guides').isVisible(), false, 'guides leave the photo viewfinder clean');
  assert.equal(await page.locator('#guide-note').isVisible(), false);
  const download = page.waitForEvent('download'); await page.locator('#photo-shutter').click(); await download;
  assert.equal((await state()).tasks.progress, 6);
  await findNext('bag'); await task('pack', 'player').click(); await close();
  await page.locator('[data-view="bed"]').click();
  await page.waitForFunction(() => !window.__roomDebug.objects().find(item => item.id === 'player').visible);
  assert.equal(await cue('player').isVisible(), false, 'packed props lose their halos and labels');
  await page.locator('#plan-toggle').click(); await task('open', 'bag').click(); await task('unpack', 'player').click(); await close();
  await cue('player').waitFor({ state: 'visible' });
  await page.locator('#guides-toggle').click(); await page.locator('#interaction-guides').waitFor({ state: 'hidden' });
  assert.equal(await page.locator('#guide-note').isVisible(), false);
  assert.equal(await page.locator('#guides-toggle').getAttribute('aria-pressed'), 'false');
  await page.locator('#guides-toggle').click(); await page.locator('#interaction-guides').waitFor({ state: 'visible' });
  await page.locator('#guide-dismiss').click(); assert.equal(await page.locator('#guide-note').isVisible(), false);
  assert.equal(await page.locator('#interaction-guides').isVisible(), true, 'dismissing the coach retains object hints');
  for (const view of ['room', 'bed', 'collection', 'desk']) {
    await page.locator(`[data-view="${view}"]`).click(); await page.waitForTimeout(250);
    const boxes = await page.locator('.object-cue.is-active:visible').evaluateAll(nodes => nodes.map(node => { const r = node.getBoundingClientRect(); return { id: node.dataset.guide, x: r.x, y: r.y, w: r.width, h: r.height }; }));
    for (let i = 0; i < boxes.length; i++) for (const other of boxes.slice(i + 1)) {
      const a = boxes[i]; assert.equal(a.x < other.x + other.w && a.x + a.w > other.x && a.y < other.y + other.h && a.y + a.h > other.y, false, `${a.id} / ${other.id} callouts do not overlap`);
    }
    await page.screenshot({ path: `artifacts/guides/verified-${view}.png` });
  }
  await cue('camera').focus(); await page.keyboard.press('Enter'); assert.match(await page.locator('#detail-title').textContent(), /New camera/); await close();
  console.log('Actual mesh silhouettes, thin contour pixels, quiet resting labels, all object actions, guidance, keyboard, packing and clean photos: passed');

  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    await page.reload(); await page.waitForFunction(() => window.__roomDebug?.snapshot().ready); await page.locator('#enter').click();
    await page.locator('#plan-toggle').click(); await task('reset-prompt').click(); await task('reset').click(); await close();
    await page.locator('#guide-find').click(); await cue('phone').tap(); await task('reply', 'photo').tap(); await close();
    await page.locator('#guide-find').click(); await cue('player').waitFor({ state: 'visible' });
    await cue('player').tap(); await task('song', 'closer').tap(); await close();
    await page.locator('#guide-find').click(); await cue('headphones').tap(); await task('headphones').tap(); await close();
    await page.locator('#guide-find').click(); await cue('flyer').waitFor({ state: 'visible' });
    assert.ok(await cue('flyer').isVisible(), 'Find centers the mall guide even on narrow phones');
    const coach = await page.locator('#guide-note').boundingBox(), map = await page.locator('#map-toggle').boundingBox();
    assert.ok(coach.y + coach.height <= map.y, 'the guide note does not cover the room map button');
    for (const rect of await page.locator('.object-cue.is-active:visible').evaluateAll(nodes => nodes.map(n => { const r = n.getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; }))) {
      assert.ok(rect.x >= 0 && rect.x + rect.w <= width && rect.y >= 0 && rect.y + rect.h <= 844, `cue fits ${width}px: ${JSON.stringify(rect)}`);
      assert.ok(rect.w >= 44 && rect.h >= 44, 'focused actions remain touch-sized');
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.screenshot({ path: `artifacts/guides/mobile-find-flyer-${width}.png` });
  }
  assert.deepEqual(errors, []); console.log('390px / 320px touch guidance, target framing, controls and browser errors: passed');
} finally { await browser.close(); }
