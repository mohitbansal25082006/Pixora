import assert from 'node:assert/strict';
export const options = {
  limit: 120,
  seconds: 90,
  scrolls: 3,
  wait: 300,
  overlay: true,
  adapters: true,
  preserve: true,
};
let originalGate;
export async function fixture(req, res) {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.endsWith('.svg')) {
    if (url.pathname === '/large.svg' && originalGate) await originalGate;
    const n = url.pathname.includes('large') ? 1000 : 96;
    res.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'no-store' });
    res.end(
      '<svg xmlns="http://www.w3.org/2000/svg" width="' +
        n +
        '" height="' +
        n / 2 +
        '"><rect width="100%" height="100%" fill="#875caa"/></svg>',
    );
    return;
  }
  if (url.pathname === '/missing.png') {
    res.writeHead(404);
    res.end();
    return;
  }
  if (url.pathname === '/manifest.json') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end('{"icons":[{"src":"/icon.svg"}]}');
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html' });
  if (url.pathname === '/frame') {
    res.end('<img src="/frame.svg">');
    return;
  }
  res.end(
    `<!doctype html><title>Local image fixture</title><meta property="og:image" content="/og.svg"><link rel="manifest" href="/manifest.json"><link rel="preload" as="image" href="/preload.svg"><style>body{min-height:300vh}.wall{background-image:url(/wall.svg)}.wall::after{content:url(/pseudo.svg)}</style><script type="application/ld+json">{"@type":"ImageObject","contentUrl":"/structured.svg"}</script><figure class="gallery"><picture><source srcset="/small.svg 1x, /large.svg 2x"><img alt="Violet study" src="/small.svg" data-original="/large.svg" data-src="/missing.png"></picture></figure><img hidden alt="Hidden image" src="/hidden.svg"><div class="wall">Background</div><div id="host"></div><iframe src="/frame"></iframe><script>document.querySelector("#host").attachShadow({mode:"open"}).innerHTML='<img src="/shadow.svg">'</script>`,
  );
}
export async function waitDatabase(page, scanId, kind) {
  const deadline = Date.now() + 30000;
  let last;
  while (Date.now() < deadline) {
    last = await page.evaluate(
      async ({ scanId }) => {
        const db = await new Promise((resolve, reject) => {
          const op = indexedDB.open('pixora');
          op.onsuccess = () => resolve(op.result);
          op.onerror = () => reject(op.error);
        });
        const get = (req) =>
          new Promise((resolve) => {
            req.onsuccess = () => resolve(req.result);
          });
        const tx = db.transaction(['scanSessions', 'assets']);
        const [s, rows] = await Promise.all([
          get(tx.objectStore('scanSessions').get(scanId)),
          get(tx.objectStore('assets').index('sessionId').getAll(scanId)),
        ]);
        db.close();
        return { s, rows };
      },
      { scanId },
    );
    if (kind === 'done' && last.s && last.s.state !== 'running') return last;
    if (kind === 'first' && last.rows.length) return last.rows;
    if (last.rows.some((a) => a.variants.some((v) => v.url.includes(kind)))) return last.rows;
    await new Promise((done) => setTimeout(done, 100));
  }
  throw new Error('Timed out waiting for ' + kind + ' in ' + JSON.stringify(last?.s));
}
export async function verifyDiscovery({ active, popup, page, origin, out }) {
  const source = await popup.evaluate(async () => {
    const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    return tab.id;
  });
  const run = (msg) => popup.evaluate((m) => chrome.runtime.sendMessage(m), msg);
  const start = async (mode, extra = {}) => {
    const result = await run({ type: 'scan.start', mode, options, tabIds: [source], ...extra });
    assert.equal(result.ok, true, JSON.stringify(result));
    return result.value;
  };
  const stop = (id) => run({ type: 'scan.control', id, action: 'stop' });
  const quickStart = performance.now();
  const quick = await start('Quick Scan');
  const first = await waitDatabase(popup, quick, 'done');
  const quickMs = Math.round(performance.now() - quickStart);
  assert.equal(first.s.state, 'complete');
  assert.ok(first.rows.some((a) => a.name === 'Violet study'));
  await page.goto(origin + '/dashboard.html#Discover');
  await page.getByRole('combobox', { name: 'Source tabs' }).selectOption(String(source));
  await page.getByRole('button', { name: 'Start scan' }).click();
  const launched = await page.waitForFunction(
    (old) => {
      const select = [...document.querySelectorAll('select')].find((s) =>
        s.closest('label')?.textContent?.startsWith('Scan session'),
      );
      return select?.value && select.value !== old && select.value;
    },
    quick,
    { polling: 100 },
  );
  await waitDatabase(popup, await launched.jsonValue(), 'done');
  await page.getByRole('button', { name: /Violet study/ }).waitFor();
  await page.reload();
  await page.getByRole('button', { name: /Violet study/ }).waitFor();
  const deepStart = performance.now();
  const deep = await start('Deep Scan'),
    expanded = await waitDatabase(popup, deep, 'done');
  const deepMs = Math.round(performance.now() - deepStart);
  const urls = expanded.rows.flatMap((a) => a.variants.map((v) => new URL(v.url).pathname));
  for (const name of [
    'wall',
    'pseudo',
    'structured',
    'frame',
    'shadow',
    'hidden',
    'og',
    'icon',
    'preload',
  ])
    assert.ok(urls.includes('/' + name + '.svg'), JSON.stringify(urls));
  let releaseOriginal;
  originalGate = new Promise((resolve) => {
    releaseOriginal = resolve;
  });
  const huntStart = performance.now();
  let hunted, firstResultMs;
  try {
    hunted = await start('Original Hunt');
    const pending = await waitDatabase(popup, hunted, '/large.svg');
    firstResultMs = Math.round(performance.now() - huntStart);
    assert.ok(
      pending.some((a) => a.variants.some((v) => v.url.endsWith('/large.svg') && !v.state)),
      'New candidates must be visible while their original is still loading',
    );
  } finally {
    releaseOriginal();
    originalGate = undefined;
  }
  const verified = await waitDatabase(popup, hunted, 'done');
  console.log('Loopback request to observed commit (ms, includes polling)', {
    quick: quickMs,
    deep: deepMs,
    firstHuntResults: firstResultMs,
    hunt: Math.round(performance.now() - huntStart),
    images: verified.rows.length,
  });
  const violet = verified.rows.find((a) => a.name === 'Violet study');
  assert.ok(violet);
  assert.equal(violet.variants.find((v) => v.url.endsWith('/large.svg')).width, 1000);
  assert.equal(violet.variants.find((v) => v.url.endsWith('/missing.png')).state, 'unavailable');
  await page.goto(origin + '/dashboard.html#Original%20Hunt');
  await page.getByRole('button', { name: /Violet study/ }).waitFor();
  await page.screenshot({ path: out + '/original-hunt.png' });
  await page.getByRole('button', { name: /Violet study/ }).click();
  await page.getByRole('dialog', { name: 'Source inspector' }).waitFor();
  await page.getByText('Verified Original', { exact: true }).first().waitFor();
  await page.keyboard.press('Escape');
  await page.getByRole('link', { name: 'Compare', exact: true }).click();
  await page.getByRole('button', { name: /Violet study/ }).click();
  await page.getByRole('button', { name: 'Overlay slider' }).click();
  await page.getByLabel('Comparison split').fill('35');
  await page.screenshot({ path: out + '/compare.png' });
  await page.keyboard.press('Escape');
  const gallery = await start('Gallery Scan'),
    galleryRows = await waitDatabase(popup, gallery, 'done');
  assert.ok(galleryRows.rows.some((a) => a.name === 'Violet study'));
  assert.ok(!galleryRows.rows.some((a) => a.name === 'Hidden image'));
  const live = await start('Live Scan');
  await waitDatabase(popup, live, 'first');
  await active.evaluate(() => {
    const im = document.createElement('img');
    im.src = '/live.svg';
    document.body.append(im);
  });
  await waitDatabase(popup, live, '/live.svg');
  await stop(live);
  await active.locator('[data-pixora-overlay]').waitFor({ state: 'detached' });
  const pick = await start('Pick Mode');
  await active.locator('figure img').click();
  await waitDatabase(popup, pick, '/small.svg');
  await active.keyboard.press('Escape');
  await waitDatabase(popup, pick, 'done');
  const area = await start('Area Scan');
  await active.mouse.move(30, 10);
  await active.mouse.down();
  await active.mouse.move(220, 110);
  await active.mouse.up();
  assert.ok((await waitDatabase(popup, area, 'done')).rows.some((a) => a.name === 'Violet study'));
  const scroll = await start('Auto Scroll Scan');
  await run({ type: 'scan.control', id: scroll, action: 'pause' });
  await run({ type: 'scan.control', id: scroll, action: 'resume' });
  await waitDatabase(popup, scroll, 'done');
  assert.equal(await active.evaluate(() => window.scrollY), 0);
  const cont = await start('Continuous Session');
  await waitDatabase(popup, cont, 'first');
  await active.goto(new URL('/next', active.url()).href);
  await active.evaluate(() => {
    const im = document.createElement('img');
    im.src = '/next-page.svg';
    document.body.append(im);
  });
  await waitDatabase(popup, cont, '/next-page.svg');
  await stop(cont);
  const access = await run({ type: 'scan.start', mode: 'Network Scan', tabIds: [source], options });
  assert.equal(access.ok, false, 'Network observation requires an explicit grant');
  console.log(
    'Verified extraction layers, checked and failed variants, Compare, live updates, overlay picking, area selection, scrolling, continuous navigation and network denial.',
  );
}
