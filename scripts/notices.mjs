import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const lock = JSON.parse(await readFile('package-lock.json', 'utf8'));
const runtime = Object.keys(lock.packages).filter(
  (path) => path && !lock.packages[path].dev && !path.includes('/@types/'),
);
const bundled = new Set([
  ...runtime,
  'node_modules/wxt',
  'node_modules/@wxt-dev/browser',
  'node_modules/tailwindcss',
]);
const sections = [];
for (const path of [...bundled].sort()) {
  const info = JSON.parse(await readFile(join(path, 'package.json'), 'utf8'));
  const files = (await readdir(path)).filter((file) =>
    /^(licen[cs]e|copying)(\.(md|txt))?$/i.test(file),
  );
  const texts = await Promise.all(files.map((file) => readFile(join(path, file), 'utf8')));
  if (!texts.length && ['@wxt-dev/browser', '@react-three/fiber'].includes(info.name)) {
    const mit = await readFile('node_modules/wxt/LICENSE', 'utf8');
    // The published Fiber package omits the repository's v9.4.0 LICENSE.
    texts.push(
      info.name === '@react-three/fiber'
        ? mit.replace('Copyright (c) 2023 Aaron', 'Copyright (c) 2019-2025 Poimandres')
        : mit,
    );
  }
  if (!texts.length) throw new Error('Missing license text for ' + info.name);
  sections.push(info.name + ' ' + info.version + '\n\n' + texts.join('\n').trim());
}
await writeFile(
  'public/THIRD-PARTY-NOTICES.txt',
  sections.join('\n\n' + '='.repeat(64) + '\n\n') + '\n',
);
