import { chromium } from '@playwright/test';
import { mkdir, access, readdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';

await mkdir('artifacts', { recursive: true });
async function browserPath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  try { await access(chromium.executablePath()); return chromium.executablePath(); } catch { /* Try an already installed Windows browser. */ }
  if (process.env.LOCALAPPDATA) {
    const cache = path.join(process.env.LOCALAPPDATA, 'ms-playwright');
    const dirs = await readdir(cache).catch(() => []);
    for (const dir of dirs.filter(d => /^chromium-\d+$/.test(d)).sort().reverse()) {
      const executable = path.join(cache, dir, 'chrome-win64/chrome.exe');
      try { await access(executable); return executable; } catch { /* Next candidate. */ }
    }
  }
  throw new Error('Set CHROME_PATH to an installed Chromium executable, or run npx playwright install chromium.');
}
const browser = await chromium.launch({ executablePath: await browserPath(), headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => { if (message.type() === 'error') console.log('Browser:', message.text()); });
try {
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'domcontentloaded', timeout: 30000 });
  await page.waitForFunction(() => window.__roomDebug?.snapshot().ready, { timeout: 60000 });
  await page.waitForTimeout(1200);
  console.log('Initial:', await page.evaluate(() => window.__roomDebug.snapshot()));
  await page.screenshot({ path: 'artifacts/room-first.png' });
  await page.locator('#enter').click(); await page.waitForTimeout(650);
  await page.screenshot({ path: 'artifacts/room-entered.png' });
  await page.waitForTimeout(3300);
  const rugPoint = await page.evaluate(() => window.__roomDebug.floorPoint(-1.2, 1.2));
  await page.mouse.click(rugPoint.x, rugPoint.y);
  await page.waitForFunction(() => { const s = window.__roomDebug.snapshot(); return s.pathLength === 0 && Math.hypot(s.position[0] + 1.2, s.position[2] - 1.2) < .15; }, { timeout: 10000 });
  assert.ok(await page.evaluate(() => window.__roomDebug.snapshot().canWalk));
  console.log('Click-to-walk across the crochet rug: passed');
  await page.locator('[data-view="room"]').click();
  await page.waitForFunction(() => { const s = window.__roomDebug.snapshot(); return s.pathLength === 0 && Math.hypot(s.position[0] - 1.56, s.position[2] - 3.03) < .05; }, { timeout: 10000 });
  await page.waitForTimeout(1400);
  const floorPoint = await page.evaluate(() => window.__roomDebug.floorPoint(1.15, -1.15));
  console.log('Floor click screen point:', floorPoint);
  await page.mouse.click(floorPoint.x, floorPoint.y);
  await page.waitForTimeout(3500);
  const floorState = await page.evaluate(() => window.__roomDebug.snapshot());
  assert.ok(Math.hypot(floorState.position[0] - 1.15, floorState.position[2] + 1.15) < .15, `click floor walks to the requested location: ${JSON.stringify(floorState)}`);
  console.log('Click-to-walk: passed');
  const targets = { bed: [-1.06, 1.45], collection: [.85, .4], desk: [-1.19, 1.97], room: [1.56, 3.03] };
  for (const [view, [x, z]] of Object.entries(targets)) {
    await page.locator(`[data-view="${view}"]`).click();
    await page.waitForFunction(({ x, z }) => { const s = window.__roomDebug.snapshot(); return s.pathLength === 0 && Math.hypot(s.position[0] - x, s.position[2] - z) < .05; }, { x, z }, { timeout: 12000 });
    await page.waitForTimeout(1200);
    assert.ok(await page.evaluate(() => window.__roomDebug.snapshot().canWalk));
    await page.screenshot({ path: `artifacts/view-${view}.png` });
    console.log(`Navigation ${view}: passed`);
    if (view === 'collection') {
      const tv = await page.evaluate(() => window.__roomDebug.objects().find(o => o.id === 'tv'));
      await page.mouse.click(tv.x, tv.y); await page.waitForTimeout(300);
      assert.equal(await page.locator('#detail-title').textContent(), 'Saturday afternoon television.');
      await page.locator('[data-action="tv"]').click();
      assert.equal(await page.evaluate(() => window.__roomDebug.snapshot().tvOn), false);
      await page.keyboard.press('Escape'); console.log('TV interaction: passed');
    }
    if (view === 'desk') {
      const camera = await page.evaluate(() => window.__roomDebug.objects().find(o => o.id === 'camera'));
      await page.mouse.click(camera.x, camera.y); await page.waitForTimeout(200);
      assert.equal(await page.locator('#detail-title').textContent(), 'New camera. First afternoon.');
      await page.keyboard.press('Escape'); console.log('Desk object interaction: passed');
    }
  }
  const before = await page.evaluate(() => window.__roomDebug.snapshot());
  await page.keyboard.down('w'); await page.waitForTimeout(600); await page.keyboard.up('w');
  const after = await page.evaluate(() => window.__roomDebug.snapshot());
  assert.ok(Math.hypot(before.position[0] - after.position[0], before.position[2] - after.position[2]) > .4, 'keyboard moves camera');
  assert.equal(after.canWalk, true); console.log('Keyboard movement: passed');
  const yaw = after.yaw;
  await page.mouse.move(780, 450); await page.mouse.down(); await page.mouse.move(1000, 460, { steps: 8 }); await page.mouse.up();
  assert.ok(Math.abs((await page.evaluate(() => window.__roomDebug.snapshot())).yaw - yaw) > .5); console.log('Mouse look: passed');
  await page.locator('#help').click(); assert.equal(await page.locator('#modal-backdrop').isVisible(), true);
  await page.keyboard.press('Escape'); assert.equal(await page.locator('#modal-backdrop').isVisible(), false);
  await page.locator('#map-toggle').click(); assert.equal(await page.locator('#room-map').isVisible(), true);
  await page.locator('#close-map').click(); console.log('Help and minimap: passed');
  await page.locator('#sound').click(); assert.equal(await page.locator('#sound').getAttribute('aria-pressed'), 'true');
  await page.locator('#sound').click(); assert.equal(await page.locator('#sound').getAttribute('aria-pressed'), 'false');
  const downloadEvent = page.waitForEvent('download'); await page.locator('#capture').click(); const download = await downloadEvent;
  assert.ok(download.suggestedFilename().startsWith('Saturday-2pm-')); await download.saveAs('artifacts/camera-download.png'); console.log('Audio and PNG download: passed');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('[data-view="room"]').click(); await page.waitForTimeout(2500);
  await page.screenshot({ path: 'artifacts/mobile.png' });
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false);
  console.log('Mobile layout: passed');
  console.log('Errors:', errors);
  assert.deepEqual(errors, []);
} finally { await browser.close(); }
