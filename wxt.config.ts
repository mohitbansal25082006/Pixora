import { defineConfig } from 'wxt';
import tailwind from '@tailwindcss/vite';
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifestVersion: 3,
  vite: () => ({ plugins: [tailwind()] }),
  manifest: {
    name: 'Pixora',
    description: 'A private creative workspace for original-quality images.',
    minimum_chrome_version: '116',
    permissions: ['activeTab', 'scripting', 'sidePanel', 'offscreen', 'contextMenus', 'alarms'],
    optional_permissions: ['webRequest', 'tabs'],
    optional_host_permissions: ['https://*/*', 'http://*/*'],
    incognito: 'not_allowed',
    icons: { 16: 'icons/16.png', 32: 'icons/32.png', 48: 'icons/48.png', 128: 'icons/128.png' },
    action: { default_title: 'Open Pixora' },
    content_security_policy: {
      extension_pages: "script-src 'self'; object-src 'none'; base-uri 'none'; frame-src 'none'",
    },
  },
});
