import { chromium } from '@playwright/test';
import { access, readdir } from 'node:fs/promises';
import path from 'node:path';

async function browserPath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  try { await access(chromium.executablePath()); return chromium.executablePath(); } catch {}
  if (process.env.LOCALAPPDATA) {
    const cache = path.join(process.env.LOCALAPPDATA, 'ms-playwright');
    for (const dir of (await readdir(cache).catch(() => [])).filter(d => /^chromium-\d+$/.test(d)).sort().reverse()) {
      const executable = path.join(cache, dir, 'chrome-win64/chrome.exe');
      try { await access(executable); return executable; } catch {}
    }
  }
  throw new Error('Set CHROME_PATH to an installed Chromium executable, or run npx playwright install chromium.');
}
export async function launchBrowser() { return chromium.launch({ executablePath: await browserPath(), headless: true }); }
