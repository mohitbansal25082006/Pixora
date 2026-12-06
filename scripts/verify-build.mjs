import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { resolve } from 'node:path';
const root = resolve('.output/chrome-mv3'),
  manifest = JSON.parse(await readFile(resolve(root, 'manifest.json'), 'utf8'));
assert.equal(manifest.manifest_version, 3);
assert.equal(manifest.version, '1.0.0');
assert.deepEqual(manifest.host_permissions ?? [], [], 'Website access must be optional');
assert.deepEqual(manifest.content_scripts ?? [], [], 'Page bridge must be injected on demand');
for (const file of [
  manifest.background.service_worker,
  manifest.action.default_popup,
  manifest.side_panel.default_path,
  manifest.options_ui.page,
  ...Object.values(manifest.icons),
  'dashboard.html',
  'offscreen.html',
  'content-scripts/page.js',
  'art/vesper.webp',
])
  await access(resolve(root, file));
console.log('Verified MV3 surfaces, packaged assets and optional-only host access.');
