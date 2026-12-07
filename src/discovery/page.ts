import { extract, makeFinding, verify, candidates } from './extract';
import { overlay } from './overlay';
import { adapterFor } from './adapters';
import { address, imagePath, type Finding, type PageStart, type Variant } from './model';
export function startPage(job: PageStart) {
  const platform = adapterFor(location.hostname);
  const adapters =
    job.options.adapters && !(platform && job.options.disabledAdapters?.includes(platform.name));
  const controller = new AbortController(),
    signal = controller.signal,
    observers: MutationObserver[] = [];
  const cleanups: (() => void)[] = [];
  const observed = new WeakSet<Node>(),
    pending = new Set<Element | Document>();
  const seen = new Set<string>(),
    decoded = new Map<string, Promise<Partial<Variant>>>();
  const ongoing = [
    'Live Scan',
    'Continuous Session',
    'Network Scan',
    'Pick Mode',
    'Area Scan',
  ].includes(job.mode);
  let queued = Promise.resolve(),
    closing = false,
    paused = false,
    updateTimer = 0,
    localCount = 0;
  const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
  const dispose = () => {
    if (signal.aborted) return;
    controller.abort();
    for (const o of observers) o.disconnect();
    for (const fn of cleanups) fn();
    clearTimeout(updateTimer);
  };
  async function finish(error?: string) {
    if (closing || signal.aborted) return;
    closing = true;
    dispose();
    await chrome.runtime
      .sendMessage({ type: 'scan.event', id: job.id, kind: 'done', error })
      .catch(() => undefined);
  }
  const enqueue = (fn: () => Promise<void>) => {
    queued = queued
      .then(async () => {
        if (!signal.aborted) await fn();
      })
      .catch((e) => {
        if (!signal.aborted) void finish(e instanceof Error ? e.message : 'Page scan failed.');
      });
    return queued;
  };
  async function publish(rows: Finding[]) {
    signal.throwIfAborted();
    const reply = await chrome.runtime.sendMessage({
      type: 'scan.event',
      kind: 'batch',
      id: job.id,
      rows,
    });
    if (!reply?.ok) throw new Error(reply?.error || 'Session has ended.');
    localCount = reply.count;
    return Boolean(reply.full);
  }
  async function verifyBatch(rows: Finding[]) {
    const queue = rows.flatMap((row) => row.variants).values();
    async function nextCandidate() {
      for (const variant of queue) {
        signal.throwIfAborted();
        let result = decoded.get(variant.url);
        if (!result) {
          result = verify(variant.url, signal);
          decoded.set(variant.url, result);
        }
        Object.assign(variant, await result);
      }
    }
    await Promise.all(Array.from({ length: 4 }, nextCandidate));
  }
  async function send(batch: Finding[], hunt = job.mode === 'Original Hunt') {
    for (let i = 0; i < batch.length; i += 12) {
      signal.throwIfAborted();
      const rows: Finding[] = [];
      for (const item of batch.slice(i, i + 12)) {
        const row = hunt && job.options.adapters ? candidates(item) : item;
        const signature = JSON.stringify([row.page, row.variants, hunt]);
        if (seen.has(signature)) continue;
        if (seen.size > job.options.limit * 60) {
          await finish();
          return;
        }
        seen.add(signature);
        rows.push(row);
      }
      if (rows.length) {
        let full = await publish(rows);
        if (hunt) {
          await verifyBatch(rows);
          full = await publish(rows);
        }
        if (full) {
          await finish();
          return;
        }
      }
    }
  }
  const watch = (root: Document | ShadowRoot) => {
    if (
      !['Live Scan', 'Continuous Session', 'Auto Scroll Scan', 'Network Scan'].includes(job.mode) ||
      observed.has(root)
    )
      return;
    observed.add(root);
    function schedule() {
      if (updateTimer || signal.aborted) return;
      updateTimer = window.setTimeout(() => {
        updateTimer = 0;
        const nodes = [...pending];
        pending.clear();
        void enqueue(async () => {
          for (const n of nodes) if (n.isConnected) await scan(n);
        });
      }, 120);
    }
    function changed(node: Node) {
      if (node.nodeType !== Node.ELEMENT_NODE) return;
      const el = node as Element;
      if (el.closest('[data-pixora-overlay]')) return;
      if (pending.size >= 200) {
        pending.clear();
        pending.add(document);
      } else if (!pending.has(document)) pending.add(el.closest('picture') ?? el);
      schedule();
    }
    const observer = new MutationObserver((records) => {
      for (const r of records) {
        if (r.type === 'attributes') changed(r.target);
        else
          for (const n of r.addedNodes) {
            if (n.nodeType === 3) changed(r.target);
            else changed(n);
          }
      }
    });
    observer.observe(root, { subtree: true, childList: true, attributes: true });
    observers.push(observer);
    root.addEventListener(
      'load',
      (e) => {
        const el = e.target as Element;
        if (el?.localName === 'iframe' || el?.localName === 'img') changed(el);
      },
      { capture: true, signal },
    );
  };
  const scan = (root: Document | Element = document, selected?: (el: Element) => boolean) =>
    extract(root, { mode: job.mode, adapters, signal, send, watch, selected });
  const timer = window.setTimeout(() => void finish(), Math.max(1, job.until - Date.now()));
  cleanups.push(() => clearTimeout(timer));
  const submit = (el: Element, url?: string, hunt = false) => {
    const row = makeFinding(el, adapters, url);
    if (row) void enqueue(() => send([row], hunt));
  };
  if (['Pick Mode', 'Area Scan'].includes(job.mode) || (job.options.overlay && ongoing))
    overlay(
      job.mode,
      {
        pick: submit,
        area: (r) =>
          void enqueue(async () => {
            await scan(document, (el) => {
              const b = el.getBoundingClientRect();
              return (
                b.width > 0 &&
                b.height > 0 &&
                b.right > r.left &&
                b.left < r.right &&
                b.bottom > r.top &&
                b.top < r.bottom
              );
            });
            await finish();
          }),
        finish: () => void enqueue(() => finish()),
      },
      signal,
    );
  if (job.mode === 'Network Scan') {
    const heartbeat = setInterval(() => {
      void chrome.runtime
        .sendMessage({ type: 'scan.event', kind: 'network.active', id: job.id })
        .then((reply) => {
          if (!reply?.ok) dispose();
        }, dispose);
    }, 20000);
    cleanups.push(() => clearInterval(heartbeat));
    const timings = (entries: PerformanceEntry[]) =>
      entries.flatMap((e) => {
        const r = e as PerformanceResourceTiming,
          url = address(r.name);
        if (!url || !(r.initiatorType === 'img' || imagePath(url))) return [];
        return [
          {
            page: location.href,
            name: (new URL(url).pathname.split('/').pop() || 'Network image').slice(0, 160),
            adapter: 'Universal',
            variants: [
              {
                url,
                evidence: ['Resource timing'],
                ...(r.encodedBodySize ? { bytes: r.encodedBodySize } : {}),
              },
            ],
          },
        ];
      });
    const o = new PerformanceObserver((list) => {
      const rows = timings(list.getEntries());
      if (rows.length) void enqueue(() => send(rows));
    });
    o.observe({ type: 'resource', buffered: true });
    cleanups.push(() => o.disconnect());
  }
  if (ongoing && job.mode !== 'Pick Mode' && job.mode !== 'Area Scan') {
    let previous = location.href;
    const historyTimer = setInterval(() => {
      if (location.href !== previous) {
        previous = location.href;
        void enqueue(() => scan());
      }
    }, 600);
    cleanups.push(() => clearInterval(historyTimer));
  }
  void enqueue(async () => {
    if (job.focusUrl) {
      const img = [...document.images].find(
        (i) => i.currentSrc === job.focusUrl || i.src === job.focusUrl,
      );
      const row = img
        ? makeFinding(img, adapters, job.focusUrl)
        : {
            page: location.href,
            name: 'Selected image',
            adapter: 'Universal',
            variants: [{ url: job.focusUrl, evidence: ['Context menu'] }],
          };
      if (row) await send([row], true);
      await finish();
      return;
    }
    if (job.mode === 'Pick Mode' || job.mode === 'Area Scan') return;
    await scan();
    if (job.mode === 'Auto Scroll Scan') {
      const x = scrollX,
        y = scrollY;
      cleanups.push(() => scrollTo({ left: x, top: y, behavior: 'instant' }));
      let stale = 0;
      for (let step = 0; step < job.options.scrolls && stale < 3; step++) {
        while (paused && !signal.aborted) await sleep(150);
        signal.throwIfAborted();
        const before = localCount,
          oldY = scrollY;
        scrollBy({ top: Math.max(100, innerHeight * 0.85), behavior: 'instant' });
        await sleep(job.options.wait);
        const nodes = [...pending];
        pending.clear();
        if (nodes.length) for (const n of nodes) await scan(n);
        else await scan();
        stale = oldY === scrollY && localCount === before ? stale + 1 : 0;
      }
    }
    if (!ongoing) await finish();
  });
  return {
    id: job.id,
    dispose,
    pause: (value: boolean) => {
      paused = value;
    },
  };
}
