import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createServer } from 'node:http';

import { chromium } from 'playwright';
import { fixture, verifyDiscovery } from './discovery-browser.mjs';

const root = resolve('.output/chrome-mv3');
const manifest = JSON.parse(await readFile(resolve(root, 'manifest.json'), 'utf8'));
assert.deepEqual(manifest.host_permissions ?? [], []);
const executablePath = process.env.PIXORA_BROWSER;

const label = (process.env.PIXORA_TARGET ?? 'chromium').replace(/[^a-z0-9-]/gi, '');
const out = resolve('artifacts', label);
await mkdir(out, { recursive: true });
const server = createServer(fixture);
await new Promise((done) => server.listen(0, '127.0.0.1', done));
let context;
try {
  context = await chromium.launchPersistentContext('', {
    channel: executablePath ? undefined : 'chromium',
    executablePath,
    headless: true,
    ignoreDefaultArgs: ['--disable-extensions'],
    args: [
      '--enable-unsafe-extension-debugging',
      '--enable-unsafe-swiftshader',
      '--use-angle=swiftshader',
      ...(label === 'chrome'
        ? []
        : ['--disable-extensions-except=' + root, '--load-extension=' + root]),
    ],
    viewport: { width: 1440, height: 940 },
  });
  context.setDefaultTimeout(20000);
  const failures = [];
  const observe = (page) => {
    page.on('pageerror', (e) => {
      failures.push(e.message);
      console.log('Page error:', e.message);
    });
    page.on('console', (m) => {
      if (m.type() === 'error') console.log('Console error:', m.text());
    });
  };
  context.pages().forEach(observe);
  context.on('page', observe);
  const first = context.pages()[0] ?? (await context.newPage());
  const cdp = await context.newCDPSession(first);
  const browserCdp = await context.browser().newBrowserCDPSession();
  let worker = context.serviceWorkers().find((w) => w.url().endsWith('/background.js'));
  if (!worker)
    worker = await context
      .waitForEvent('serviceworker', {
        predicate: (w) => w.url().endsWith('/background.js'),
        timeout: 2000,
      })
      .catch(() => null);
  if (!worker) {
    await first.goto('chrome://extensions/');
    const toggle = first.locator('#devMode');
    if ((await toggle.getAttribute('aria-checked')) !== 'true') await toggle.click();
    await browserCdp.send('Extensions.loadUnpacked', { path: root });
    worker =
      context.serviceWorkers().find((w) => w.url().endsWith('/background.js')) ??
      (await context.waitForEvent('serviceworker', {
        predicate: (w) => w.url().endsWith('/background.js'),
        timeout: 15000,
      }));
  }
  const origin =
    new URL(worker.url()).origin === 'null'
      ? worker.url().split('/').slice(0, 3).join('/')
      : new URL(worker.url()).origin;
  console.log('Installed', label, (await cdp.send('Browser.getVersion')).product);
  let page = context.pages().find((p) => p.url().startsWith(origin + '/dashboard.html'));
  for (let i = 0; !page && i < 30; i++) {
    await new Promise((done) => setTimeout(done, 150));
    page = context.pages().find((p) => p.url().startsWith(origin + '/dashboard.html'));
  }
  if (!page)
    console.log(
      'Startup targets',
      context.pages().map((p) => p.url()),
      worker.url(),
    );
  assert.ok(page, 'The extension should launch onboarding on installation');
  await page.bringToFront();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('dialog', { name: 'Workspace tour' }).waitFor();
  for (let i = 0; i < 6; i++)
    await page.getByRole('button', { name: 'Continue', exact: true }).click();
  await page.getByRole('button', { name: 'Open workspace', exact: true }).click();
  await page.getByRole('heading', { name: 'Overview', exact: true }).waitFor();
  await page.bringToFront();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page
    .locator('.hero canvas')
    .waitFor()
    .catch(async (err) => {
      console.log(
        'Scene diagnostics',
        await page.locator('.hero').innerText(),
        await page.evaluate(() => ({
          hidden: document.hidden,
          reduced: window.matchMedia('(prefers-reduced-motion:reduce)').matches,
        })),
        failures,
      );
      throw err;
    });
  await page.locator('.hero .mini-pixie').waitFor({ state: 'detached' });
  await page.screenshot({ path: resolve(out, 'overview.png') });
  const lost = await page.locator('.hero canvas').evaluate((canvas) => {
    const gl = canvas.getContext('webgl2');
    const ext = gl?.getExtension('WEBGL_lose_context');
    if (!ext) return false;
    ext.loseContext();
    return true;
  });
  if (lost) {
    await page.getByRole('button', { name: 'Retry 3D' }).click();
    await page.locator('.hero canvas').waitFor();
  }
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'All workspaces' }).click();
  await page.getByRole('combobox', { name: 'Search commands' }).fill('Original Hunt');
  await page.getByRole('combobox', { name: 'Search commands' }).press('Enter');
  await page.getByRole('heading', { name: 'Original Hunt', exact: true }).waitFor();
  for (const route of [
    'Discover',
    'Gallery',
    'Compare',
    'Downloads',
    'Studio',
    'GIF Studio',
    'Vault',
    'Collections',
    'Automations',
    'History',
    'Statistics',
  ]) {
    await page
      .getByRole('navigation', { name: 'Workspace navigation' })
      .getByRole('link', { name: route, exact: true })
      .click();
    await page.getByRole('heading', { name: route, exact: true, level: 1 }).waitFor();
  }
  await page.keyboard.press('Control+k');
  await page.getByRole('combobox', { name: 'Search commands' }).fill('change theme');
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'Aurora', exact: true }).click();
  await page.getByRole('button', { name: 'Apply theme', exact: true }).click();
  const popup = await context.newPage();
  const loads = [];
  popup.on('request', (r) => loads.push(r.url()));
  await popup.goto(origin + '/popup.html');
  await popup.bringToFront();
  await popup.getByRole('button', { name: 'Read page summary' }).waitFor();
  await popup
    .waitForFunction(
      () => document.querySelector('.app')?.style.getPropertyValue('--accent') === '#63e9b9',
      undefined,
      { polling: 100 },
    )
    .catch(async (e) => {
      console.log(
        'Theme diagnostics',
        await page.locator('.toast-region').innerText(),
        await popup.locator('.toast-region').innerText(),
        await popup.locator('.app').getAttribute('style'),
      );
      throw e;
    });
  assert.equal(
    loads.some((url) => url.includes('/Scene-')),
    false,
  );
  const popupReady = [];
  await popup.bringToFront();
  for (let sample = 0; sample < 5; sample++) {
    if (sample) await popup.reload();
    await popup.waitForFunction(() => performance.getEntriesByName('pixora-ui-ready').length > 0);
    popupReady.push(
      Math.round(
        await popup.evaluate(() => performance.getEntriesByName('pixora-ui-ready')[0].startTime),
      ),
    );
  }
  popupReady.sort((a, b) => a - b);
  await popup.setViewportSize({ width: 370, height: 590 });
  await popup.screenshot({ path: resolve(out, 'popup.png') });
  await page.getByRole('button', { name: 'Edit theme' }).click();
  await page.getByLabel('Preset name').fill('Field notes');
  await page.getByRole('button', { name: 'Save and apply' }).click();
  await page.getByRole('button', { name: 'Field notes', exact: true }).waitFor();
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export current' }).click();
  const file = await downloadPromise;
  assert.match(file.suggestedFilename(), /Field-notes/);
  await page.locator('input[type=file]').setInputFiles(await file.path());
  await page.getByRole('button', { name: 'Field notes (1)', exact: true }).waitFor();
  await page.reload();
  await page.getByRole('button', { name: 'Field notes (1)', exact: true }).waitFor();
  await page.getByRole('button', { name: 'Storage & privacy', exact: true }).click();
  await page.getByRole('button', { name: 'Run check' }).click();
  await page.getByText(/Service worker connected · Database v3 · DOM parser ready/).waitFor();
  assert.equal(
    await worker.evaluate(
      async () =>
        (await chrome.runtime.getContexts({ contextTypes: ['OFFSCREEN_DOCUMENT'] })).length,
    ),
    0,
  );
  const options = await context.newPage();
  await options.goto(origin + '/options.html');
  await options.getByRole('heading', { name: 'Settings', exact: true, level: 1 }).waitFor();
  const side = await context.newPage();
  await side.setViewportSize({ width: 290, height: 760 });
  await side.goto(origin + '/sidepanel.html');
  await side.getByRole('heading', { name: 'Session gallery' }).waitFor();
  assert.ok(await side.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await side.screenshot({ path: resolve(out, 'sidepanel.png') });
  const active = await context.newPage();
  await active.goto('http://127.0.0.1:' + server.address().port + '/');
  await active.bringToFront();
  const denied = await popup.evaluate(() => chrome.runtime.sendMessage({ type: 'page.inspect' }));
  assert.equal(denied.ok, false, 'A page summary requires site access');
  const inventory = await browserCdp.send('Target.getTargets', {
    filter: [{ type: 'tab', exclude: false }],
  });
  const targetId = inventory.targetInfos.find((target) => target.url === active.url())?.targetId;
  assert.ok(targetId, 'Expected a browser tab for the local image fixture');
  const id = origin.split('//')[1];
  try {
    await browserCdp.send('Extensions.triggerAction', { id, targetId });
    // Toolbar dispatch completes before the temporary grant reaches every browser process.
    const summary = await popup.waitForFunction(
      async () => {
        const reply = await chrome.runtime.sendMessage({ type: 'page.inspect' });
        return reply.ok && reply;
      },
      undefined,
      { polling: 100, timeout: 5000 },
    );
    const info = await summary.jsonValue();
    assert.equal(info.value?.images, 2, JSON.stringify(info));
    assert.equal(info.value.domain, '127.0.0.1');
    console.log('Verified toolbar grant and content bridge.');
    await verifyDiscovery({ active, popup, page, origin, out });
  } catch (e) {
    if (!/wasn't found|not found|was not found|Unknown method/i.test(e.message)) throw e;
    console.log('This browser lacks CDP toolbar actions.');
  }
  await popup.bringToFront();
  await popup.getByRole('button', { name: 'Open side panel' }).click();
  await popup.waitForFunction(
    async () => (await chrome.runtime.getContexts({ contextTypes: ['SIDE_PANEL'] })).length > 0,
  );
  await page.bringToFront();
  await page.goto(origin + '/dashboard.html');
  await page.setViewportSize({ width: 375, height: 780 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page
    .getByRole('dialog', { name: 'Navigation' })
    .getByRole('link', { name: 'Studio', exact: true })
    .click();
  await page.getByRole('heading', { name: 'Studio', exact: true, level: 1 }).waitFor();
  await page.goto(origin + '/dashboard.html');
  await page.getByRole('heading', { name: 'Overview', exact: true }).waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  assert.equal(await page.locator('canvas').count(), 0);
  await page.screenshot({ path: resolve(out, 'narrow.png') });
  assert.deepEqual(failures, []);
  console.log(
    'Passed onboarding, 14 workspaces, 3D, themes, cross-surface persistence, diagnostics, keyboard navigation and responsive fallback. Popup navigation-to-UI-ready (ms, five samples):',
    popupReady,
    'median:',
    popupReady[2],
  );
} finally {
  try {
    await context?.close();
  } finally {
    await new Promise((done) => server.close(done));
  }
}
