import type { z } from 'zod';
import { sessions, record } from './store';
import { address, scanDefaults, type Target, type Session, type PageStart } from './model';
import { eventSchema, type startSchema, type stopSchema } from './contracts';

type Start = z.infer<typeof startSchema>;
type Control = z.infer<typeof stopSchema>;
const active = () => sessions.where('state').equals('running').toArray();
const webListeners = new Map<string, () => void>();
const scope = (origin: string) => origin + '/*';
function webOrigin(url?: string) {
  const valid = address(url);
  return valid && /^https?:/.test(valid) ? new URL(valid).origin : null;
}
function human(error: unknown) {
  return error instanceof Error ? error.message : 'Browser operation failed.';
}
async function closeTarget(session: Session, t: Target) {
  const key = session.id + ':' + t.id;
  webListeners.get(key)?.();
  webListeners.delete(key);
  if (t.documentId)
    await chrome.tabs
      .sendMessage(t.id, { type: 'scan.end', id: session.id }, { documentId: t.documentId })
      .catch(() => undefined);
  if (t.owned) {
    const tab = await chrome.tabs.get(t.id).catch(() => null);
    if (tab && tab.url === t.label) await chrome.tabs.remove(t.id).catch(() => undefined);
  }
}
async function endTarget(id: string, tabId: number, error?: string, doc?: string) {
  const end = await sessions.db.transaction('rw', sessions, async () => {
    const s = await sessions.get(id),
      t = s?.targets.find((t) => t.id === tabId);
    if (!s || s.state !== 'running' || t?.state !== 'running' || (doc && t.documentId !== doc))
      return;
    t.state = error ? 'error' : 'done';
    t.error = error;
    if (s.targets.every((t) => t.state !== 'running'))
      s.state = s.targets.some((t) => t.state === 'error') ? 'error' : 'complete';
    await sessions.put(s);
    return { s, t };
  });
  if (end) {
    if (end.s.state !== 'running') await chrome.alarms.clear('scan:' + id);
    await closeTarget(end.s, end.t);
  }
}
async function stop(id: string) {
  const s = await sessions.db.transaction('rw', sessions, async () => {
    const s = await sessions.get(id);
    if (s?.state !== 'running') return;
    s.state = 'stopped';
    const targets = s.targets.filter((t) => t.state === 'running');
    for (const t of targets) t.state = 'done';
    await sessions.put(s);
    return { ...s, targets };
  });
  if (s) {
    await chrome.alarms.clear('scan:' + id);
    await Promise.all(s.targets.map((t) => closeTarget(s, t)));
  }
}
async function network(s: Session, t: Target) {
  if (s.mode !== 'Network Scan' || t.state !== 'running') return;
  const key = s.id + ':' + t.id;
  if (webListeners.has(key)) return;
  const access = await chrome.permissions.getAll();
  if (
    !access.permissions?.includes('webRequest') ||
    !(await chrome.permissions.contains({ origins: [scope(t.origin)] }))
  )
    throw new Error('Allow network observation and site access for this tab.');
  const current = await sessions.get(s.id);
  if (
    current?.state !== 'running' ||
    !current.targets.some((x) => x.id === t.id && x.state === 'running')
  )
    throw new Error('This scan has ended.');
  if (webListeners.has(key)) return;
  const event = chrome.webRequest.onCompleted;
  const handler: Parameters<typeof event.addListener>[0] = (d) => {
    if (d.tabId !== t.id || d.statusCode < 200 || d.statusCode >= 300 || !address(d.url)) return;
    const mime = d.responseHeaders
      ?.find((h) => h.name.toLowerCase() === 'content-type')
      ?.value?.split(';')[0]
      ?.trim()
      .toLowerCase();
    if (mime ? !mime.startsWith('image/') : d.type !== 'image') return;
    const bytes = Number(
      d.responseHeaders?.find((h) => h.name.toLowerCase() === 'content-length')?.value,
    );
    void record(
      s.id,
      t.id,
      [
        {
          page: t.label,
          name: (new URL(d.url).pathname.split('/').pop() || 'Network image').slice(0, 160),
          adapter: 'Universal',
          variants: [
            {
              url: d.url,
              evidence: ['Network response', 'Frame ' + d.frameId],
              status: d.statusCode,
              ...(mime ? { mime } : {}),
              ...(bytes > 0 ? { bytes } : {}),
            },
          ],
        },
      ],
      t.documentId,
    )
      .then((r) => (r.full ? endTarget(s.id, t.id) : undefined))
      .catch(() => undefined);
  };
  event.addListener(
    handler,
    {
      urls: access.origins?.length ? access.origins : [scope(t.origin)],
      tabId: t.id,
      types: ['image', 'xmlhttprequest', 'other', 'media'],
    },
    ['responseHeaders'],
  );
  webListeners.set(key, () => event.removeListener(handler));
}
async function run(s: Session, t: Target, focusUrl?: string) {
  const tab = await chrome.tabs.get(t.id);
  if (webOrigin(tab.url) !== t.origin)
    throw new Error('Page access changed. Open the toolbar on this page or grant the site access.');
  const [injection] = await chrome.scripting.executeScript({
    target: { tabId: t.id },
    files: ['content-scripts/page.js'],
  });
  if (!injection?.documentId) throw new Error('The browser could not reach this page.');
  const documentId = injection.documentId;
  const fresh = await sessions.db.transaction('rw', sessions, async () => {
    const current = await sessions.get(s.id),
      target = current?.targets.find((x) => x.id === t.id);
    if (current?.state !== 'running' || target?.state !== 'running') return;
    if (target.documentId === documentId) return;
    target.documentId = documentId;
    target.label = tab.url!;
    await sessions.put(current);
    return target;
  });
  if (!fresh) return;
  await network(s, fresh);
  const msg: PageStart = {
    type: 'scan.run',
    id: s.id,
    mode: s.mode,
    options: s.options,
    until: s.until,
    focusUrl,
  };
  await chrome.tabs.sendMessage(t.id, msg, { documentId });
  if (s.mode === 'Pick Mode' || s.mode === 'Area Scan') {
    await chrome.tabs.update(t.id, { active: true });
    await chrome.windows.update(tab.windowId, { focused: true });
  }
}
async function loadLink(tabId: number) {
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    const tab = await chrome.tabs.get(tabId);
    if (tab.status === 'complete' && webOrigin(tab.url)) return tab;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error('The supplied page took too long to load.');
}
export async function startScan(msg: Start, focusUrl?: string) {
  let tabs: chrome.tabs.Tab[] = [],
    owned: number | undefined;
  try {
    if (msg.mode === 'Link Scan') {
      const origin = webOrigin(msg.url);
      if (!origin || !(await chrome.permissions.contains({ origins: [scope(origin)] })))
        throw new Error('Grant access to the supplied link before scanning.');
      const tab = await chrome.tabs.create({ url: msg.url, active: false });
      owned = tab.id;
      if (owned === undefined) throw new Error('Could not open the supplied link.');
      const loaded = await loadLink(owned);
      if (webOrigin(loaded.url) !== origin)
        throw new Error('The link redirected to another site. Select the final URL to scan it.');
      tabs = [loaded];
    } else if (msg.tabIds) {
      if (msg.mode !== 'Multi-Tab Scan' && msg.tabIds.length !== 1)
        throw new Error('Select one source tab.');
      tabs = await Promise.all([...new Set(msg.tabIds)].map((id) => chrome.tabs.get(id)));
    } else tabs = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
    if (!tabs.length) throw new Error('Select a webpage to scan.');
    const targets: Target[] = tabs.map((tab) => {
      const origin = webOrigin(tab.url);
      if (!origin || tab.id === undefined)
        throw new Error(
          'Open the Pixora toolbar on an HTTP or HTTPS page, or choose a tab and grant access.',
        );
      return { id: tab.id, origin, label: tab.url!, state: 'running', owned: owned === tab.id };
    });
    const startedAt = Date.now(),
      id = crypto.randomUUID();
    const session: Session = {
      id,
      mode: msg.mode,
      options: msg.options,
      startedAt,
      until: startedAt + msg.options.seconds * 1000,
      targets,
      state: 'running',
      count: 0,
      paused: false,
    };
    await sessions.db.transaction('rw', sessions, async () => {
      if (
        (await active()).some((s) =>
          s.targets.some((t) => t.state === 'running' && targets.some((x) => x.id === t.id)),
        )
      )
        throw new Error('This tab already has a running scan. Finish it before starting another.');
      await sessions.add(session);
    });
    owned = undefined;
    try {
      await chrome.alarms.create('scan:' + id, { when: session.until });
      await Promise.all(
        targets.map((t) => run(session, t, focusUrl).catch((e) => endTarget(id, t.id, human(e)))),
      );
      const current = await sessions.get(id);
      if (current?.state === 'error' && current.targets.every((t) => t.state === 'error'))
        throw new Error(current.targets[0]?.error);
    } catch (e) {
      await stop(id);
      throw e;
    }
    return id;
  } finally {
    if (owned !== undefined) await chrome.tabs.remove(owned).catch(() => undefined);
  }
}
export async function controlScan(msg: Control) {
  if (msg.action === 'stop') {
    await stop(msg.id);
    return null;
  }
  const s = await sessions.get(msg.id);
  if (s?.mode !== 'Auto Scroll Scan' || s.state !== 'running')
    throw new Error('Only an active auto-scroll scan can pause.');
  const paused = msg.action === 'pause';
  await Promise.all(
    s.targets
      .filter((t) => t.state === 'running' && t.documentId)
      .map((t) =>
        chrome.tabs.sendMessage(
          t.id,
          { type: 'scan.pause', id: s.id, paused },
          { documentId: t.documentId },
        ),
      ),
  );
  await sessions.update(s.id, { paused });
  return null;
}
export async function pageEvent(raw: unknown, sender: chrome.runtime.MessageSender) {
  const msg = eventSchema.parse(raw);
  const tabId = sender.tab?.id;
  if (tabId === undefined || sender.frameId !== 0 || !sender.documentId || !webOrigin(sender.url))
    throw new Error('Unexpected scan source.');
  if (msg.kind === 'done') {
    await endTarget(msg.id, tabId, msg.error, sender.documentId);
    return { ok: true };
  }
  if (msg.kind === 'network.active') {
    const session = await sessions.get(msg.id);
    const target = session?.targets.find(
      (t) => t.id === tabId && t.state === 'running' && t.documentId === sender.documentId,
    );
    if (session?.state !== 'running' || session.mode !== 'Network Scan' || !target)
      throw new Error('Network observation has ended.');
    await network(session, target);
    return { ok: true };
  }
  return { ok: true, ...(await record(msg.id, tabId, msg.rows, sender.documentId)) };
}
export function setupDiscovery() {
  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name.startsWith('scan:')) void stop(alarm.name.slice(5));
  });
  chrome.runtime.onStartup.addListener(() => {
    for (const remove of webListeners.values()) remove();
    webListeners.clear();
    // A new browser session can reuse tab IDs. Close persisted sessions without touching new tabs.
    void sessions
      .where('state')
      .equals('running')
      .modify((s) => {
        s.state = 'stopped';
        for (const t of s.targets) if (t.state === 'running') t.state = 'done';
      });
  });
  chrome.tabs.onRemoved.addListener((id) => {
    void active().then((all) =>
      Promise.all(all.map((s) => endTarget(s.id, id, 'Source tab closed.'))),
    );
  });
  chrome.tabs.onUpdated.addListener((id, change, tab) => {
    if (change.status !== 'complete' && change.status !== 'loading') return;
    void active().then(async (all) => {
      for (const s of all) {
        const t = s.targets.find((t) => t.id === id && t.state === 'running' && t.documentId);
        if (!t) continue;
        if (change.status === 'loading') {
          if (s.mode !== 'Continuous Session') await endTarget(s.id, id);
        } else if (s.mode === 'Continuous Session') {
          if (webOrigin(tab.url) !== t.origin) {
            await endTarget(s.id, id, 'The tab left the approved site.');
            continue;
          }
          await run(s, t).catch((e) => endTarget(s.id, id, human(e)));
        }
      }
    });
  });
  chrome.permissions.onRemoved.addListener((p) => {
    void active().then(async (all) => {
      for (const s of all)
        for (const t of s.targets)
          if (
            t.state === 'running' &&
            ((s.mode === 'Network Scan' &&
              (p.permissions?.includes('webRequest') || p.origins?.length)) ||
              p.origins?.includes(scope(t.origin)))
          )
            await endTarget(s.id, t.id, 'Site or network access was removed.');
    });
  });
  chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === 'pixora-hunt' && tab?.id !== undefined && address(info.srcUrl)) {
      void startScan(
        { type: 'scan.start', mode: 'Original Hunt', options: scanDefaults, tabIds: [tab.id] },
        info.srcUrl,
      )
        .finally(() =>
          chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') + '#Original%20Hunt' }),
        )
        .catch(() => undefined);
    }
  });
  chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create(
      {
        id: 'pixora-hunt',
        title: 'Find original with Pixora',
        contexts: ['image'],
        documentUrlPatterns: ['http://*/*', 'https://*/*'],
      },
      () => void chrome.runtime.lastError,
    );
  });
  void active().then(async (all) => {
    for (const s of all) {
      if (s.until <= Date.now()) {
        await stop(s.id);
        continue;
      }
      if (s.mode === 'Network Scan')
        for (const t of s.targets)
          await network(s, t).catch((e) => endTarget(s.id, t.id, human(e)));
    }
  });
}
