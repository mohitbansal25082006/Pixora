import { defineBackground } from 'wxt/utils/define-background';
import { requestSchema } from '../src/core/validation';
import { pageOrigin, trustedSurface, type Request } from '../src/core/messaging';
import { db } from '../src/core/db';
import { controlScan, pageEvent, setupDiscovery, startScan } from '../src/discovery/worker';
let checking: Promise<{ database: number; offscreen: string }> | undefined;
async function check() {
  await db.open();
  const url = chrome.runtime.getURL('offscreen.html');
  try {
    if (!(await chrome.runtime.getContexts({ documentUrls: [url] })).length)
      await chrome.offscreen.createDocument({
        url: 'offscreen.html',
        reasons: [chrome.offscreen.Reason.DOM_PARSER],
        justification: 'Validate the local DOM parser when the user runs workspace diagnostics.',
      });
    const parsed = await chrome.runtime.sendMessage({ type: 'offscreen.check' });
    if (parsed !== 'ready') throw new Error('Local parser did not respond.');
    return { database: db.verno, offscreen: parsed as string };
  } finally {
    if ((await chrome.runtime.getContexts({ documentUrls: [url] })).length)
      await chrome.offscreen.closeDocument();
  }
}
async function dispatch(message: Request) {
  switch (message.type) {
    case 'scan.start':
      return startScan(message);
    case 'scan.control':
      return controlScan(message);
    case 'workspace.open':
      await chrome.tabs.create({
        url: chrome.runtime.getURL('dashboard.html') + '#' + encodeURIComponent(message.route),
      });
      return null;
    case 'runtime.check':
      return (checking ??= check().finally(() => {
        checking = undefined;
      }));
    case 'page.inspect': {
      const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
      if (!tab?.id || !pageOrigin(tab.url))
        throw new Error(
          'Open an HTTP or HTTPS webpage and click the Pixora toolbar icon to allow access.',
        );
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        files: ['content-scripts/page.js'],
      });
      return chrome.tabs.sendMessage(tab.id, { type: 'page.summary' });
    }
  }
}
export default defineBackground(() => {
  setupDiscovery();
  chrome.runtime.onInstalled.addListener(({ reason }) => {
    if (reason === 'install')
      void chrome.tabs.create({ url: chrome.runtime.getURL('dashboard.html') + '#welcome' });
  });
  chrome.runtime.onMessage.addListener((raw, sender, respond) => {
    if (raw?.type === 'scan.event' && sender.id === chrome.runtime.id) {
      void pageEvent(raw, sender).then(respond, (e) =>
        respond({ ok: false, error: e instanceof Error ? e.message : 'Invalid page event.' }),
      );
      return true;
    }
    if (raw?.type === 'offscreen.check' || !trustedSurface(sender, chrome.runtime.id)) return;
    const parsed = requestSchema.safeParse(raw);
    if (!parsed.success) {
      respond({ ok: false, error: 'Unsupported workspace request.' });
      return;
    }
    void dispatch(parsed.data).then(
      (value) => respond({ ok: true, value }),
      (error) =>
        respond({
          ok: false,
          error: error instanceof Error ? error.message : 'Browser operation failed.',
        }),
    );
    return true;
  });
});
