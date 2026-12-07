export const modes = [
  'Quick Scan',
  'Deep Scan',
  'Original Hunt',
  'Live Scan',
  'Network Scan',
  'Pick Mode',
  'Area Scan',
  'Auto Scroll Scan',
  'Gallery Scan',
  'Multi-Tab Scan',
  'Link Scan',
  'Continuous Session',
] as const;
export type Mode = (typeof modes)[number];
export const instructions: Record<Mode, string> = {
  'Quick Scan': 'Collect images and responsive sources on the selected page.',
  'Deep Scan': 'Include stylesheets, page metadata, open shadow roots and accessible frames.',
  'Original Hunt':
    'Decode candidate images and compare their actual dimensions and source evidence.',
  'Live Scan': 'Keep collecting new images as the page changes.',
  'Network Scan': 'Observe image requests on approved sites while this session is running.',
  'Pick Mode': 'Click images on the webpage to collect them. Press Escape to finish.',
  'Area Scan': 'Drag a rectangle on the webpage to collect the images inside.',
  'Auto Scroll Scan': 'Scroll the page in steps to reveal lazy-loaded images.',
  'Gallery Scan': 'Inspect gallery, carousel and slideshow items and their linked images.',
  'Multi-Tab Scan': 'Collect from the tabs you select and retain the page for each result.',
  'Link Scan': 'Open the supplied page in a temporary tab and inspect its image sources.',
  'Continuous Session': 'Follow this tab through changes and same-origin navigation until stopped.',
};
export type Options = {
  limit: number;
  seconds: number;
  scrolls: number;
  wait: number;
  overlay: boolean;
  adapters: boolean;
  preserve: boolean;
  disabledAdapters?: string[];
};
export const scanDefaults: Options = {
  limit: 300,
  seconds: 180,
  scrolls: 20,
  wait: 800,
  overlay: true,
  adapters: true,
  preserve: true,
};
export type Variant = {
  url: string;
  evidence: string[];
  state?: 'decoded' | 'unavailable';
  width?: number;
  height?: number;
  mime?: string;
  bytes?: number;
  status?: number;
  bitDepth?: number;
  frames?: number;
  alpha?: boolean;
  profile?: string;
  exif?: boolean;
  sha256?: string;
};
export type Finding = { name: string; page: string; variants: Variant[]; adapter: string };
export type Asset = Finding & {
  id: string;
  sessionId: string;
  sourceId: string;
  tabId: number;
  createdAt: number;
  format: string;
};
export type Target = {
  id: number;
  origin: string;
  label: string;
  state: 'running' | 'done' | 'error';
  documentId?: string;
  owned?: boolean;
  error?: string;
};
export type Session = {
  id: string;
  mode: Mode;
  startedAt: number;
  until: number;
  options: Options;
  targets: Target[];
  state: 'running' | 'complete' | 'stopped' | 'error';
  count: number;
  paused: boolean;
};
export type PageStart = {
  type: 'scan.run';
  id: string;
  mode: Mode;
  options: Options;
  until: number;
  focusUrl?: string;
};
export function address(raw: string | null | undefined, base?: string): string | null {
  if (!raw?.trim() || raw.length > 16384 || raw.trim().startsWith('#')) return null;
  try {
    const u = new URL(raw, base);
    if (u.username || u.password) return null;
    if (
      u.protocol === 'https:' ||
      u.protocol === 'http:' ||
      (u.protocol === 'data:' &&
        /^data:image\/(?:png|gif|jpe?g|webp|avif|svg\+xml|bmp|x-icon)[;,]/i.test(raw))
    )
      return u.href;
  } catch {
    /* malformed page attribute */
  }
  return null;
}
export const imagePath = (url: string) =>
  /\.(?:avif|bmp|gif|ico|jpe?g|jfif|png|svg|tiff?|webp)(?:$|[?#])/i.test(url);
export function formatOf(v: Variant) {
  return (
    v.mime?.split('/')[1]?.split(';')[0] ||
    /^data:image\/([^;,]+)/i.exec(v.url)?.[1] ||
    /\.([a-z0-9]{2,5})(?:[?#]|$)/i.exec(v.url.split('?')[0]!)?.[1] ||
    'image'
  )
    .replace('svg+xml', 'svg')
    .toUpperCase();
}
export function srcset(input: string) {
  const urls: string[] = [];
  // HTML consumes the URL up to whitespace. Commas inside a data URL or CDN transform are valid.
  const pattern = /[^\t\n\f\r ,]+(?:,[^\t\n\f\r ]+)*/g;
  let i = 0;
  while (i < input.length && urls.length < 48) {
    pattern.lastIndex = i;
    const token = pattern.exec(input);
    if (!token) break;
    const url = token[0].replace(/,+$/, '');
    urls.push(url);
    i = pattern.lastIndex;
    if (input[i] === ',' || token[0].endsWith(',')) {
      i += Number(input[i] === ',');
      continue;
    }
    const comma = input.indexOf(',', i);
    i = comma < 0 ? input.length : comma + 1;
  }
  return urls;
}
export function cssUrls(value: string) {
  const urls = Array.from(
    value.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*?))\s*\)/gi),
    (m) => m[1] ?? m[2] ?? m[3] ?? '',
  );
  for (const match of value.matchAll(/(?:image-set\(|,)\s*["']([^"']+)["']\s+(?:\d|\.)/gi))
    urls.push(match[1]!);
  return urls;
}
export function combine(a: Variant, b: Variant): Variant {
  const verified = a.state === 'decoded' ? a : b;
  return {
    ...a,
    ...b,
    ...(verified.state === 'decoded'
      ? { state: verified.state, width: verified.width, height: verified.height }
      : {}),
    evidence: [...new Set([...a.evidence, ...b.evidence])].slice(0, 24),
  };
}
export function rank(v: Variant, preserve = true) {
  if (v.state !== 'decoded') return -1;
  const area = (v.width ?? 0) * (v.height ?? 0);
  const source =
    v.evidence.includes('Declared original') || v.evidence.includes('Original content URL');
  const candidate = v.evidence.some((e) => e.startsWith('CDN ·'));
  return (
    Math.log2(1 + area) * 10 +
    (source ? (preserve ? 18 : 4) : candidate ? 2 : 0) +
    (preserve && (v.frames ?? 0) > 1 ? 18 : 0) +
    (preserve && v.alpha ? 2 : 0) +
    (preserve && (v.exif || v.profile) ? 1 : 0)
  );
}
export function ordered(variants: Variant[], preserve = true) {
  const visible = (v: Variant) =>
    v.state === 'unavailable' ? -1 : Number(v.evidence.includes('Displayed source'));
  return [...variants].sort(
    (a, b) => rank(b, preserve) - rank(a, preserve) || visible(b) - visible(a),
  );
}
export function quality(v: Variant, best = false) {
  if (v.state === 'unavailable') return 'Unavailable';
  if (v.state !== 'decoded') return 'Unverified';
  if (v.evidence.includes('Declared original') || v.evidence.includes('Original content URL'))
    return 'Verified Original';
  if (v.evidence.some((e) => e.startsWith('CDN ·'))) return 'Likely Original';
  if (Math.max(v.width ?? 0, v.height ?? 0) <= 256) return 'Thumbnail';
  if (best) return 'Highest Available';
  if ((v.width ?? 0) * (v.height ?? 0) >= 4000000) return 'High Resolution';
  return v.evidence.some((e) => /Responsive|thumbnail/i.test(e)) ? 'Optimized' : 'Preview';
}
