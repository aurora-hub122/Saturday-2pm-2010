import { launchBrowser } from './browser.mjs';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';

await mkdir('artifacts/tasks', { recursive: true });
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 });
const errors = []; page.on('pageerror', error => errors.push(error.message));
page.on('console', message => { if (message.type() === 'error') console.log('Browser:', message.text()); });
const state = () => page.evaluate(() => window.__roomDebug.snapshot());
async function view(id) {
  await page.locator(`[data-view="${id}"]`).click();
  await page.waitForFunction(() => window.__roomDebug.snapshot().pathLength === 0, null, { timeout: 12000 }); await page.waitForTimeout(1500);
}
async function object(id) {
  const item = await page.evaluate(id => window.__roomDebug.objects().find(item => item.id === id), id);
  assert.ok(item.visible && item.x > 0 && item.x < 1440 && item.y > 0 && item.y < 960, `${id} is visible in the current view: ${JSON.stringify(item)}`);
  await page.mouse.click(item.x, item.y); await page.waitForTimeout(250);
  assert.equal(await page.locator('#modal-backdrop').isVisible(), true, `${id} opens with a real 3D click`);
}
const task = (name, id) => page.locator(`[data-task="${name}"]${id ? `[data-id="${id}"]` : ''}`);
async function close() { await page.keyboard.press('Escape'); }
async function journal(id) { await page.locator('#plan-toggle').click(); await task('open', id).click(); }
try {
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__roomDebug?.snapshot().ready, null, { timeout: 60000 });
  await page.locator('#enter').click(); await page.waitForTimeout(650);
  assert.equal((await state()).tasks.progress, 0);
  await page.screenshot({ path: 'artifacts/tasks/room.png' });
  await view('bed');
  await object('player'); assert.equal(await page.locator('#detail-title').textContent(), 'One more song before you go.');
  await task('song', 'closer').click(); assert.equal((await state()).tasks.song, 'closer');
  await page.screenshot({ path: 'artifacts/tasks/player.png' }); await close();
  await object('headphones'); await task('headphones').click();
  const volume = await page.locator('#listening-volume').boundingBox();
  await page.mouse.click(volume.x + volume.width * .35, volume.y + volume.height / 2); assert.equal((await state()).tasks.headphonesTried, true);
  await page.screenshot({ path: 'artifacts/tasks/headphones.png' }); await close();
  console.log('Physical bed props, song choice, headphones and volume: passed');
  await view('desk'); await page.screenshot({ path: 'artifacts/tasks/desk.png' });
  await object('flyer'); await task('unfoldFlyer').click(); await task('mallFloor', '5F').click(); await task('destination', 'roof').click();
  assert.equal((await state()).tasks.destination, 'roof'); await page.screenshot({ path: 'artifacts/tasks/flyer.png' }); await close();
  await object('foldedMap'); await task('unfoldMap').click(); await task('future').click();
  assert.match(await page.locator('.route-ticket').innerText(), /Four stops/);
  await task('today').first().click(); await task('route').click(); assert.equal((await state()).tasks.route, 'bus12');
  await page.screenshot({ path: 'artifacts/tasks/map.png' }); await close();
  await object('phone'); assert.match(await page.locator('.phone-chat').innerText(), /Rooftop it is/);
  await task('reply', 'photo').click(); assert.equal((await state()).tasks.reply, 'photo');
  assert.match(await page.locator('.phone-chat').innerText(), /profile picture/); await page.screenshot({ path: 'artifacts/tasks/phone.png' }); await close();
  await object('camera'); await task('compose').click(); assert.equal((await state()).photoMode, true);
  await page.screenshot({ path: 'artifacts/tasks/viewfinder.png' });
  const photoDownload = page.waitForEvent('download'); await page.locator('#photo-shutter').click();
  await (await photoDownload).saveAs('artifacts/tasks/room-photo.png');
  assert.equal((await state()).tasks.photoCount, 1); assert.equal((await state()).photoMode, false);
  assert.equal((await state()).tasks.progress, 6);
  console.log('Physical desk props, venue, route, contextual chat, and real photo: passed');
  const rotationBefore = (await state()).chairRotation;
  // Start the look gesture on the bare wall, away from the new clickable object labels.
  await page.mouse.move(800, 260); await page.mouse.down(); await page.mouse.move(1030, 390, { steps: 10 }); await page.mouse.up();
  const chair = await page.evaluate(() => window.__roomDebug.objects().find(object => object.id === 'swivelChair'));
  await page.mouse.click(chair.x, chair.y); await page.waitForTimeout(450);
  assert.ok((await state()).chairRotation > rotationBefore + .2);
  await page.screenshot({ path: 'artifacts/tasks/swivel-chair.png' });
  console.log('Physical swivel chair click and rotation: passed');
  await view('room'); await object('bag');
  assert.equal(await task('zip').isEnabled(), false);
  await page.locator('[data-pack-id="player"]').dragTo(page.locator('#bag-drop'));
  assert.ok((await state()).tasks.packed.includes('player'));
  for (const id of ['headphones', 'flyer', 'foldedMap', 'phone', 'camera']) await task('pack', id).click();
  const hidden = await page.evaluate(() => window.__roomDebug.objects().filter(object => ['player', 'headphones', 'flyer', 'foldedMap', 'phone', 'camera'].includes(object.id)).every(object => !object.visible));
  assert.equal(hidden, true, 'packed items leave their original scene locations');
  await task('zip').click(); assert.equal((await state()).tasks.progress, 7);
  await page.screenshot({ path: 'artifacts/tasks/packed-bag.png' });
  const cardDownload = page.waitForEvent('download'); await task('postcard').click();
  await (await cardDownload).saveAs('artifacts/tasks/afternoon-card.png');
  await close(); await page.screenshot({ path: 'artifacts/tasks/packed-room.png' });
  console.log('Bag drag-and-drop, packing, scene updates, and postcard export: passed');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__roomDebug?.snapshot().ready); await page.locator('#enter').click();
  assert.equal((await state()).tasks.progress, 7); assert.equal((await state()).tasks.song, 'closer');
  await journal('player'); await task('song', 'balloon').click();
  assert.equal((await state()).tasks.zipped, false); assert.equal((await state()).tasks.packed.includes('player'), false);
  await close();
  await page.locator('#plan-toggle').click(); await task('reset-prompt').click(); await task('cancel-reset').click(); assert.equal((await state()).tasks.progress, 6);
  await task('reset-prompt').click(); await task('reset').click(); assert.equal((await state()).tasks.progress, 0); await close();
  console.log('Reload persistence, editing a packed choice, and explicit reset: passed');
  await page.setViewportSize({ width: 390, height: 844 });
  for (const id of ['player', 'flyer', 'foldedMap', 'phone', 'camera', 'bag']) {
    await journal(id);
    if (id === 'flyer') await task('unfoldFlyer').click();
    if (id === 'foldedMap') await task('unfoldMap').click();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    assert.ok(await page.locator('#detail').evaluate(node => node.scrollWidth <= node.clientWidth + 1), `${id} dialog fits mobile`);
    await page.screenshot({ path: `artifacts/tasks/mobile-${id}.png` }); await close();
  }
  assert.deepEqual(errors, []); console.log('Mobile task dialogs and browser errors: passed');
} finally { await browser.close(); }
