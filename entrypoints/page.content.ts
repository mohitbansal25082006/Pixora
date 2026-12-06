import { defineContentScript } from 'wxt/utils/define-content-script';
// The user's activeTab grant supplies access when this file is injected by tab ID.
export default defineContentScript({
  registration: 'runtime',
  matches: [],
  main() {
    const state = globalThis as typeof globalThis & { __pixoraBridge?: boolean };
    if (state.__pixoraBridge) return;
    state.__pixoraBridge = true;
    chrome.runtime.onMessage.addListener((message, sender, reply) => {
      if (sender.id === chrome.runtime.id && message?.type === 'page.summary')
        reply({
          domain: location.hostname,
          title: document.title.slice(0, 180),
          images: document.images.length,
        });
    });
  },
});
