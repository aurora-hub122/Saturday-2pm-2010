import { launchBrowser } from './browser.mjs';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { PLACES } from '../src/afternoon-state.js';
import { FLOORS } from '../src/plaza.js';

await mkdir('artifacts/maps', { recursive: true });
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => { if (/WebGL.*INVALID_|GL_INVALID_OPERATION|bad image data/.test(message.text())) errors.push(message.text()); });
page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
const task = (name, id) => page.locator(`[data-task="${name}"]${id ? `[data-id="${id}"]` : ''}`);
const state = () => page.evaluate(() => window.__roomDebug.snapshot().tasks);
async function open(id) { await page.locator('#plan-toggle').click(); await task('open', id).click(); }
async function close() { await page.keyboard.press('Escape'); }
async function ready() { await page.waitForFunction(() => window.__roomDebug?.snapshot().ready, null, { timeout: 60000 }); await page.locator('#enter').click(); }

try {
  await page.goto(process.env.QA_URL || 'http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded' }); await ready();
  await page.locator('[data-view="desk"]').click();
  await page.waitForFunction(async () => { const image = new Image(); image.src = 'illustrations/sunny-plaza.svg'; await image.decode(); return image.naturalWidth === 600 && image.naturalHeight === 720; });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const flyer = await page.evaluate(() => window.__roomDebug.objects().find(object => object.id === 'flyer'));
  const brightness = await page.evaluate(async ({ x, y }) => {
    await new Promise(requestAnimationFrame);
    const canvas = document.createElement('canvas'); canvas.width = innerWidth; canvas.height = innerHeight;
    const context = canvas.getContext('2d'); context.drawImage(document.querySelector('#room'), 0, 0, innerWidth, innerHeight);
    const pixels = context.getImageData(Math.round(x) - 6, Math.round(y) - 6, 13, 13).data;
    let total = 0; for (let i = 0; i < pixels.length; i += 4) total += (pixels[i] + pixels[i + 1] + pixels[i + 2]) / 3;
    return total / (pixels.length / 4);
  }, flyer);
  assert.ok(brightness > 80, `the physical flyer renders its cover rather than black (brightness ${brightness})`);
  await page.screenshot({ path: 'artifacts/maps/physical-flyer.png' });
  await page.mouse.click(flyer.x, flyer.y);
  const cover = page.locator('.flyer-cover img'); await cover.evaluate(image => image.decode());
  assert.equal(await cover.evaluate(image => image.naturalWidth > 0), true);
  assert.equal(await cover.getAttribute('src'), 'illustrations/sunny-plaza.svg', 'the prop and panel use the same illustration');
  await page.screenshot({ path: 'artifacts/maps/opening-flyer.png' });
  await task('unfoldFlyer').click();
  assert.equal(await page.locator('.mall-floor-tabs button').count(), 5);
  for (const floor of FLOORS) {
    await task('mallFloor', floor.id).click();
    assert.equal(await page.locator('.mall-shop').count(), 2);
    for (const place of PLACES.filter(place => place.floor === floor.id)) {
      await task('inspectPlace', place.id).click();
      assert.equal(await page.locator('.mall-shop-detail h4').textContent(), place.name);
      assert.equal((await state()).destination, null, 'browsing does not commit a meeting place');
      assert.equal(await task('destination', place.id).isVisible(), true);
    }
  }
  await task('mallFloor', '2F').click(); await task('inspectPlace', 'cameraShop').click(); await task('destination', 'cameraShop').click();
  assert.equal((await state()).destination, 'cameraShop');
  await page.screenshot({ path: 'artifacts/maps/mall-2f.png' });
  await task('mallFloor', '5F').click(); assert.equal((await state()).destination, 'cameraShop');
  await page.locator('#detail').evaluate(node => node.scrollTop = node.scrollHeight);
  const closeBox = await page.locator('#close-detail').boundingBox(), detailBox = await page.locator('#detail').boundingBox();
  assert.ok(closeBox.y >= detailBox.y && closeBox.y + closeBox.height <= detailBox.y + detailBox.height, 'the close button stays visible after scrolling');
  await page.locator('#detail').evaluate(node => node.scrollTop = 0);
  await page.screenshot({ path: 'artifacts/maps/mall-roof.png' });
  await close(); await open('phone'); assert.match(await page.locator('.phone-chat').innerText(), /Lens & Light/); assert.match(await page.locator('.phone-chat').innerText(), /photo printer/);
  await close(); await open('foldedMap'); await task('unfoldMap').click();
  assert.equal(await page.locator('.transit-map [data-line]').count(), 4);
  assert.notEqual(await page.locator('[data-extension="green"]').getAttribute('stroke-dasharray'), 'none');
  assert.match(await page.locator('.route-ticket').innerText(), /Lens & Light/);
  for (const id of ['red', 'blue', 'gold', 'green']) {
    await task('transitLine', id).click();
    assert.equal(await task('transitLine', id).getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('.line-story strong').textContent(), `${id[0].toUpperCase() + id.slice(1)} 0${['red', 'blue', 'gold', 'green'].indexOf(id) + 1}`);
  }
  await page.screenshot({ path: 'artifacts/maps/transit-today.png' });
  await task('future').click(); assert.equal(await page.locator('[data-extension="green"]').getAttribute('stroke-dasharray'), 'none');
  assert.equal(await page.locator('[data-extension="blue"]').getAttribute('stroke-dasharray'), 'none');
  assert.match(await page.locator('.route-ticket').innerText(), /Four stops/); assert.equal(await task('route').count(), 0, 'future preview cannot save a route that is not open');
  await page.screenshot({ path: 'artifacts/maps/transit-future.png' });
  await task('today').first().click(); await task('route').click(); assert.equal((await state()).route, 'bus12');
  await page.reload({ waitUntil: 'domcontentloaded' }); await ready();
  assert.equal((await state()).destination, null); assert.equal((await state()).route, null);
  await open('flyer'); await task('unfoldFlyer').click(); assert.equal(await task('mallFloor', '1F').getAttribute('aria-pressed'), 'true');
  await task('mallFloor', '4F').press('Enter'); assert.equal(await task('mallFloor', '4F').getAttribute('aria-pressed'), 'true');
  await task('inspectPlace', 'cinema').press('Enter'); await task('destination', 'cinema').press('Enter');
  assert.equal((await state()).destination, 'cinema'); await close();
  console.log('Illustrated flyer, all five floors and ten shops, browse/confirm, contextual chat, four transit lines, future preview, keyboard and reload: passed');

  for (const width of [390, 320]) {
    await page.setViewportSize({ width, height: 844 });
    if (width === 390) {
      await page.locator('#plan-toggle').click(); await task('reset-prompt').click(); await task('reset').click(); await close();
      await open('flyer'); await task('unfoldFlyer').click();
      assert.equal(await page.locator('#detail').evaluate(node => node.scrollTop), 0, 'unfolding starts at the top of the guide'); await close();
    }
    await open('flyer');
    for (const floor of FLOORS) {
      await task('mallFloor', floor.id).click();
      const place = PLACES.filter(place => place.floor === floor.id)[1];
      await task('inspectPlace', place.id).click(); await task('destination', place.id).click();
      assert.equal((await state()).destination, place.id);
      assert.ok(await page.locator('#detail').evaluate(node => node.scrollWidth <= node.clientWidth + 1), `${width}px mall fits its dialog`);
    }
    await page.locator('#detail').evaluate(node => node.scrollTop = 0);
    await page.screenshot({ path: `artifacts/maps/mobile-mall-${width}.png` }); await close();
    await open('foldedMap');
    if (width === 390) await task('unfoldMap').click();
    const viewport = page.locator('.transit-map-viewport');
    assert.ok(await viewport.evaluate(node => node.scrollWidth > node.clientWidth), 'map can pan without making labels tiny');
    await viewport.evaluate(node => node.scrollLeft = node.scrollWidth);
    assert.ok(await viewport.evaluate(node => node.scrollLeft > 0));
    for (const id of ['red', 'blue', 'gold', 'green']) await task('transitLine', id).click();
    assert.ok(await viewport.evaluate(node => node.scrollLeft > 0), 'line selection preserves the part of the map being explored');
    assert.ok(await page.locator('#detail').evaluate(node => node.scrollWidth <= node.clientWidth + 1));
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
    await page.locator('#detail').evaluate(node => node.scrollTop = 0);
    await page.screenshot({ path: `artifacts/maps/mobile-transit-${width}.png` }); await close();
  }
  assert.deepEqual(errors, []);
  console.log('320px and 390px mall selection, sideways transit-map exploration, layout and browser errors: passed');
} finally { await browser.close(); }
