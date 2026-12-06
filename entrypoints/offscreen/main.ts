chrome.runtime.onMessage.addListener((message, sender, reply) => {
  if (
    sender.id === chrome.runtime.id &&
    sender.url === chrome.runtime.getURL('background.js') &&
    message?.type === 'offscreen.check'
  ) {
    const document = new DOMParser().parseFromString('<pixora/>', 'application/xml');
    reply(document.documentElement.localName === 'pixora' ? 'ready' : 'failed');
  }
});
