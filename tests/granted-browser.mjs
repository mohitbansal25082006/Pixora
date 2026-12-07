import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { chromium } from 'playwright';
import { fixture, options, waitDatabase } from './discovery-browser.mjs';

// Native permission prompts belong to browser chrome. This disposable installation supplies
// only the loopback grant to exercise the same shipped scripts after consent.
const base = resolve(tmpdir()),
  root = await mkdtemp(join(base, 'pixora-granted-'));
const server = createServer((req, res) => {
  if (req.url.startsWith('/network-only')) {
    res.writeHead(200, { 'Content-Type': 'image/svg+xml' });
    res.end('<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12"/>');
  } else fixture(req, res);
});
let context;
try {
  await cp(resolve('.output/chrome-mv3'), root, { recursive: true });
  const path = join(root, 'manifest.json'),
    manifest = JSON.parse(await readFile(path, 'utf8'));
  assert.deepEqual(manifest.host_permissions ?? [], []);
  assert.ok(manifest.optional_permissions.includes('webRequest'));
  manifest.host_permissions = ['http://127.0.0.1/*'];
  manifest.permissions.push('webRequest');
  manifest.optional_permissions = manifest.optional_permissions.filter((p) => p !== 'webRequest');
  await writeFile(path, JSON.stringify(manifest));
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  const site = 'http://127.0.0.1:' + server.address().port;
  const chromeBrand = process.env.PIXORA_TARGET === 'chrome';
  context = await chromium.launchPersistentContext('', {
    executablePath: process.env.PIXORA_BROWSER,
    channel: process.env.PIXORA_BROWSER ? undefined : 'chromium',
    headless: true,
    ignoreDefaultArgs: ['--disable-extensions'],
    args: [
      '--enable-unsafe-extension-debugging',
      ...(chromeBrand ? [] : ['--load-extension=' + root, '--disable-extensions-except=' + root]),
    ],
  });
  const browser = context.browser(),
    cdp = await browser.newBrowserCDPSession();
  if (chromeBrand) await cdp.send('Extensions.loadUnpacked', { path: root });
  const worker =
      context.serviceWorkers()[0] ??
      (await context.waitForEvent('serviceworker', { timeout: 20000 })),
    origin = worker.url().split('/').slice(0, 3).join('/');
  const dashboard = await context.newPage();
  await dashboard.goto(origin + '/dashboard.html#Discover');
  const a = await context.newPage(),
    b = await context.newPage();
  await a.goto(site + '/a');
  await b.goto(site + '/b');
  const ids = await dashboard.evaluate(
    async (site) =>
      (await chrome.tabs.query({})).filter((t) => t.url?.startsWith(site)).map((t) => t.id),
    site,
  );
  assert.equal(ids.length, 2);
  const request = (message) => dashboard.evaluate((m) => chrome.runtime.sendMessage(m), message);
  async function start(mode, args) {
    const reply = await request({ type: 'scan.start', mode, options, ...args });
    assert.equal(reply.ok, true, JSON.stringify(reply));
    return reply.value;
  }
  const multi = await start('Multi-Tab Scan', { tabIds: ids }),
    m = await waitDatabase(dashboard, multi, 'done');
  assert.equal(m.s.state, 'complete');
  assert.equal(new Set(m.rows.map((a) => a.tabId)).size, 2);
  const link = await start('Link Scan', { url: site + '/temporary' }),
    l = await waitDatabase(dashboard, link, 'done');
  assert.equal(l.s.state, 'complete');
  assert.ok(l.rows.some((a) => a.page.endsWith('/temporary')));
  const target = l.s.targets[0].id;
  for (
    let i = 0;
    i < 30 &&
    (await dashboard.evaluate(
      async (id) => !!(await chrome.tabs.get(id).catch(() => null)),
      target,
    ));
    i++
  )
    await new Promise((done) => setTimeout(done, 100));
  assert.equal(
    await dashboard.evaluate(async (id) => !!(await chrome.tabs.get(id).catch(() => null)), target),
    false,
  );
  const tabA = await dashboard.evaluate(
    async (site) => (await chrome.tabs.query({})).find((t) => t.url === site + '/a').id,
    site,
  );
  const network = await start('Network Scan', { tabIds: [tabA] });
  await b.evaluate(() => window.fetch('/network-only?wrong-tab').then((r) => r.text()));
  await a.evaluate(() => window.fetch('/network-only?correct-tab').then((r) => r.text()));
  const rows = await waitDatabase(dashboard, network, 'correct-tab');
  assert.ok(
    rows.some((a) =>
      a.variants.some((v) => v.evidence.includes('Network response') && v.mime === 'image/svg+xml'),
    ),
  );
  assert.ok(!rows.some((a) => a.variants.some((v) => v.url.includes('wrong-tab'))));
  await request({ type: 'scan.control', id: network, action: 'stop' });
  await a.evaluate(() => window.fetch('/network-only?after-stop').then((r) => r.text()));
  const done = await waitDatabase(dashboard, network, 'done');
  assert.equal(done.s.state, 'stopped');
  assert.ok(!done.rows.some((a) => a.variants.some((v) => v.url.includes('after-stop'))));
  console.log(
    'Verified selected multi-tab results, temporary link tab cleanup, network MIME filtering, tab isolation and stopping with a loopback-only grant.',
  );
} finally {
  await context?.close();
  if (server.listening) await new Promise((done) => server.close(done));
  if (dirname(root) === base && root.startsWith(join(base, 'pixora-granted-')))
    await rm(root, { recursive: true, force: true, maxRetries: 4, retryDelay: 150 });
}
