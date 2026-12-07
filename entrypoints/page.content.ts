import { defineContentScript } from 'wxt/utils/define-content-script';
import { startPage } from '../src/discovery/page';
// The user's activeTab grant supplies access when this file is injected by tab ID.
export default defineContentScript({
  registration: 'runtime',
  matches: [],
  main() {
    const state = globalThis as typeof globalThis & { __pixoraBridge?: boolean };
    if (state.__pixoraBridge) return;
    state.__pixoraBridge = true;
    let current: ReturnType<typeof startPage> | undefined;
    chrome.runtime.onMessage.addListener((message, sender, reply) => {
      if (sender.id !== chrome.runtime.id) return;
      if (message?.type === 'scan.run') {
        current?.dispose();
        current = startPage(message);
        reply(true);
        return;
      }
      if (current && message?.id === current.id) {
        if (message.type === 'scan.end') {
          current.dispose();
          current = undefined;
          reply(true);
          return;
        }
        if (message.type === 'scan.pause') {
          current.pause(message.paused);
          reply(true);
          return;
        }
      }
      if (sender.id === chrome.runtime.id && message?.type === 'page.summary')
        reply({
          domain: location.hostname,
          title: document.title.slice(0, 180),
          images: document.images.length,
        });
    });
  },
});
