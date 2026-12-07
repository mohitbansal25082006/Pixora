import {
  address,
  combine,
  cssUrls,
  imagePath,
  srcset,
  type Finding,
  type Mode,
  type Variant,
} from './model';
import {
  adapterFor,
  adapterUrls,
  gallerySelector,
  platformName,
  resolveCDN,
  type Adapter,
} from './adapters';
import { boundedBlob, readOriginal } from './metadata';
const lazy = [
  'data-src',
  'data-lazy-src',
  'data-original-src',
  'data-original',
  'data-full',
  'data-full-src',
  'data-zoom-image',
  'data-large_image',
  'data-lazy',
  'data-flickity-lazyload',
];
const imageKeys =
  /^(?:image(?:s|url|_url)?|thumbnail(?:url)?|contentUrl|logo|poster|screenshot|original|src|largeImage|display_url|secure_url)$/i;
const pause = () => new Promise<void>((r) => setTimeout(r, 0));
export function makeFinding(el: Element, adapters: boolean, forced?: string): Finding | null {
  const doc = el.ownerDocument,
    tag = el.localName;
  const profile = adapters ? adapterFor(doc.location.hostname) : undefined;
  const variants = new Map<string, Variant>();
  const add = (raw: string | null | undefined, reason: string) => {
    const url = address(raw, el.baseURI);
    if (!url || variants.size >= 40) return;
    if (
      (reason === 'HTML image' || reason === 'Displayed source') &&
      variants.size &&
      lazy.some((a) => el.hasAttribute(a)) &&
      (url.startsWith('data:') || /(?:placeholder|spacer|blank|loading|transparent)[.-]/i.test(url))
    )
      return;
    const v: Variant = { url, evidence: [reason] };
    variants.set(url, combine(variants.get(url) ?? v, v));
  };
  if (forced) add(forced, 'Selected image');
  for (const a of lazy)
    if (el.hasAttribute(a) && !['iframe', 'script', 'audio', 'video'].includes(tag))
      add(
        el.getAttribute(a),
        /original/.test(a)
          ? 'Declared original'
          : /full|large_image|zoom/.test(a)
            ? 'Full-size attribute'
            : 'Lazy image',
      );
  if (
    tag === 'img' ||
    tag === 'image' ||
    tag === 'video' ||
    (tag === 'input' && el.getAttribute('type') === 'image')
  ) {
    add(
      el.getAttribute(tag === 'image' ? 'href' : tag === 'video' ? 'poster' : 'src'),
      'HTML image',
    );
    if (tag === 'img') {
      add((el as HTMLImageElement).currentSrc, 'Displayed source');
      for (const source of [
        el,
        ...(el.parentElement?.localName === 'picture'
          ? el.parentElement.querySelectorAll('source')
          : []),
      ])
        for (const a of ['srcset', 'data-srcset', 'data-lazy-srcset'])
          for (const url of srcset(source.getAttribute(a) ?? '')) add(url, 'Responsive source');
      const link = el.closest('a[href]')?.getAttribute('href');
      if (link && imagePath(link)) add(link, 'Linked image');
    }
  }
  if (tag === 'a' && imagePath(el.getAttribute('href') ?? ''))
    add(el.getAttribute('href'), 'Linked image');
  if (profile)
    for (const node of [el, ...(el.closest('a') && tag === 'img' ? [el.closest('a')!] : [])])
      for (const key of profile.attributes) {
        const val = node.getAttribute(key);
        if (val) for (const url of adapterUrls(key, val)) add(url, profile.name + ' metadata');
      }
  if (!variants.size) return null;
  if (profile && el.closest(profile.gallery)) {
    for (const v of variants.values()) v.evidence.push(profile.name + ' gallery');
  }
  const label =
    el.getAttribute('alt') ||
    platformName(el, profile) ||
    el.getAttribute('aria-label') ||
    el.getAttribute('title') ||
    el.closest('figure')?.querySelector('figcaption')?.textContent;
  return finding(doc, [...variants.values()], label, profile);
}
function finding(
  doc: Document,
  variants: Variant[],
  label?: string | null,
  profile?: Adapter,
): Finding {
  const url = variants[0]!.url;
  const last = new URL(url).pathname.split('/').pop();
  return {
    page: doc.URL === 'about:srcdoc' || doc.URL === 'about:blank' ? doc.baseURI : doc.URL,
    name: (label?.trim() || (!url.startsWith('data:') && last) || 'Untitled image').slice(0, 160),
    adapter: profile?.name ?? 'Universal',
    variants,
  };
}
function jsonImages(
  data: unknown,
  add: (url: string, reason: string) => void,
  structured: boolean,
  pair: (sources: [string, string][], name?: string) => void,
) {
  let visits = 0;
  function walk(item: unknown, context: boolean, depth: number, key = '') {
    if (++visits > 10000 || depth > 16) return;
    if (typeof item === 'string') {
      if (
        (context || (imagePath(item) && /^(?:https?:|\/)/.test(item))) &&
        /^(?:https?:|\/|\.\/|data:image)|\.(?:png|jpe?g|webp|gif|avif|svg)(?:[?#]|$)/i.test(item)
      )
        add(
          item,
          key === 'contentUrl'
            ? 'Original content URL'
            : structured
              ? 'JSON-LD'
              : 'Embedded image data',
        );
    } else if (Array.isArray(item)) for (const v of item) walk(v, context, depth + 1, key);
    else if (item && typeof item === 'object') {
      const imageObject = Reflect.get(item, '@type') === 'ImageObject';
      if (imageObject) {
        const sources: [string, string][] = [];
        for (const [field, via] of [
          ['contentUrl', 'Original content URL'],
          ['thumbnailUrl', 'Structured thumbnail'],
          ['url', 'JSON-LD'],
        ] as const) {
          const value = Reflect.get(item, field);
          if (typeof value === 'string') sources.push([value, via]);
        }
        const name = Reflect.get(item, 'name');
        if (sources.length) pair(sources, typeof name === 'string' ? name : undefined);
      }
      for (const [k, v] of Object.entries(item)) {
        if (imageObject && ['url', 'contentUrl', 'thumbnailUrl'].includes(k)) continue;
        if (
          ['VideoObject', 'AudioObject'].includes(Reflect.get(item, '@type')) &&
          ['url', 'contentUrl', 'embedUrl'].includes(k)
        )
          continue;
        walk(v, imageKeys.test(k) || (context && k === 'url'), depth + 1, k);
      }
    }
  }
  walk(data, false, 0);
}
function styleImages(
  el: Element,
  add: (url: string, reason: string, base?: string) => void,
  group: (sources: [string, string][]) => void,
) {
  const win = el.ownerDocument.defaultView;
  if (!win) return;
  for (const pseudo of [null, '::before', '::after']) {
    const s = win.getComputedStyle(el, pseudo);
    if (pseudo && (s.content === 'none' || s.content === 'normal')) continue;
    for (const [field, value] of [
      ['background', s.backgroundImage],
      ['mask', s.maskImage],
      ['border', s.borderImageSource],
      ['list marker', s.listStyleImage],
      ['content', s.content],
    ] as const)
      if (value && value !== 'none') {
        const via = pseudo ? 'Pseudo-element ' + pseudo : 'CSS ' + field;
        const urls = cssUrls(value);
        if (
          /^image-set\(/i.test(value) &&
          value.endsWith(')') &&
          !/\),\s*(?:url|image-set)\(/i.test(value.replace(/url\([^)]*\)/gi, ''))
        )
          group(urls.map((url) => [url, via + ' image-set']));
        else for (const url of urls) add(url, via);
      }
  }
}
function sheets(
  root: Document | ShadowRoot,
  add: (url: string, reason: string, base?: string) => void,
) {
  let visited = 0;
  function read(rules: CSSRuleList, base: string) {
    for (const r of rules) {
      if (++visited > 4000) return;
      if ('style' in r)
        for (const url of cssUrls((r as CSSStyleRule).style.cssText)) add(url, 'Stylesheet', base);
      if ('cssRules' in r) read((r as CSSGroupingRule).cssRules, base);
    }
  }
  for (const sheet of [...root.styleSheets, ...(root.adoptedStyleSheets ?? [])]) {
    try {
      read(sheet.cssRules, sheet.href || (root as Node).baseURI);
    } catch {
      /* Other origins can restrict CSSOM reads. */
    }
  }
}
export type ScanContext = {
  mode: Mode;
  adapters: boolean;
  signal: AbortSignal;
  send: (rows: Finding[]) => Promise<void>;
  watch?: (root: Document | ShadowRoot) => void;
  selected?: (el: Element) => boolean;
};
export async function extract(root: Document | ShadowRoot | Element, ctx: ScanContext) {
  const deep = ctx.mode !== 'Quick Scan' && ctx.mode !== 'Multi-Tab Scan';
  const roots: (Document | ShadowRoot | Element)[] = [root];
  const batch: Finding[] = [];
  let items = 0;
  for (let pos = 0; pos < roots.length; pos++) {
    const scope = roots[pos]!,
      doc = scope.nodeType === 9 ? (scope as Document) : scope.ownerDocument!;
    const profile = ctx.adapters ? adapterFor(doc.location.hostname) : undefined;
    const collect = (raw: string, via: string, base?: string) => {
      const url = address(raw, base ?? doc.baseURI);
      if (url) batch.push(finding(doc, [{ url, evidence: [via] }], null, profile));
    };
    const group = (items: [string, string][], name?: string) => {
      const variants = items.slice(0, 40).flatMap(([raw, via]) => {
        const url = address(raw, doc.baseURI);
        return url ? [{ url, evidence: [via] }] : [];
      });
      if (variants.length) batch.push(finding(doc, variants, name, profile));
    };
    if (scope.nodeType !== 1) {
      ctx.watch?.(scope as Document | ShadowRoot);
      if (deep && !ctx.selected && ctx.mode !== 'Gallery Scan')
        sheets(scope as Document | ShadowRoot, collect);
    }
    const walker = doc.createTreeWalker(scope, NodeFilter.SHOW_ELEMENT);
    let node: Node | null = scope.nodeType === 1 ? scope : walker.nextNode();
    while (node) {
      ctx.signal.throwIfAborted();
      const el = node as Element;
      node = walker.nextNode();
      if (el.hasAttribute('data-pixora-overlay')) continue;
      if (el.shadowRoot) roots.push(el.shadowRoot);
      if (el.localName === 'iframe' && deep && !ctx.selected) {
        try {
          const frame = (el as HTMLIFrameElement).contentDocument;
          if (frame?.documentElement) roots.push(frame);
        } catch {
          /* Browser frame boundary */
        }
      }
      if (++items % 80 === 0) await pause();
      if (ctx.selected && !ctx.selected(el)) continue;
      if (
        ctx.mode === 'Gallery Scan' &&
        !el.closest(gallerySelector + (profile ? ',' + profile.gallery : ''))
      )
        continue;
      const item = makeFinding(el, ctx.adapters);
      if (item) batch.push(item);
      if (deep) {
        if (!['script', 'style', 'meta', 'link', 'head', 'title', 'source'].includes(el.localName))
          styleImages(el, (url, reason) => collect(url, reason, el.baseURI), group);
        if (
          el.localName === 'meta' &&
          /(?:image|thumbnail|msapplication-tileimage)/i.test(
            el.getAttribute('property') ||
              el.getAttribute('name') ||
              el.getAttribute('itemprop') ||
              '',
          ) &&
          !/:(?:width|height|type|alt)$/.test(el.getAttribute('property') ?? '')
        )
          collect(el.getAttribute('content') ?? '', 'Page metadata', el.baseURI);
        if (el.localName === 'link') {
          const link = el as HTMLLinkElement;
          if (link.relList.contains('icon') || link.rel.includes('apple-touch-icon'))
            collect(link.href, 'Site icon');
          if (link.as === 'image' && link.relList.contains('preload')) {
            if (link.hasAttribute('href')) collect(link.href, 'Image preload');
            for (const url of srcset(link.getAttribute('imagesrcset') ?? ''))
              collect(url, 'Responsive preload', el.baseURI);
          }
          if (
            link.relList.contains('manifest') &&
            new URL(link.href).origin === doc.location.origin
          ) {
            try {
              const res = await fetch(link.href, {
                signal: AbortSignal.any([ctx.signal, AbortSignal.timeout(3000)]),
                credentials: 'omit',
                redirect: 'error',
              });
              const blob = res.ok ? await boundedBlob(res, 524288) : undefined;
              if (blob)
                for (const icon of JSON.parse(await blob.text()).icons ?? [])
                  if (typeof icon?.src === 'string') collect(icon.src, 'Manifest icon', link.href);
            } catch {
              /* A missing manifest does not invalidate the page scan. */
            }
          }
        }
        if (
          el.localName === 'script' &&
          /^(?:application\/(?:ld\+)?json)$/i.test(el.getAttribute('type') ?? '')
        ) {
          const raw = el.textContent ?? '';
          if (raw.length <= 524288)
            try {
              jsonImages(
                JSON.parse(raw),
                collect,
                el.getAttribute('type') === 'application/ld+json',
                group,
              );
            } catch {
              /* Embedded data can be incomplete. */
            }
        }
      }
      if (batch.length >= 20) await ctx.send(batch.splice(0));
    }
  }
  if (batch.length) await ctx.send(batch);
}
export function candidates(row: Finding) {
  const variants = new Map(row.variants.map((v) => [v.url, v]));
  for (const v of row.variants) {
    const result = resolveCDN(v.url);
    if (result && !variants.has(result.url) && variants.size < 40)
      variants.set(result.url, { url: result.url, evidence: [result.reason] });
  }
  return { ...row, variants: [...variants.values()] };
}
export async function verify(url: string, signal: AbortSignal): Promise<Partial<Variant>> {
  let details: Partial<Variant> = {};
  try {
    const original = await readOriginal(url, signal);
    if (original) {
      details = original.details;
      if (details.mime !== 'image/svg+xml') {
        const bitmap = await createImageBitmap(original.blob);
        const dimensions = { width: bitmap.width, height: bitmap.height };
        bitmap.close();
        return { ...details, ...dimensions, state: 'decoded' };
      }
    }
  } catch {
    signal.throwIfAborted();
  }
  if (signal.aborted) return Promise.reject(signal.reason);
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    const clean = () => {
      clearTimeout(timer);
      signal.removeEventListener('abort', abort);
      img.onload = img.onerror = null;
      img.removeAttribute('src');
    };
    const abort = () => {
      clean();
      reject(signal.reason);
    };
    const fail = () => {
      clean();
      resolve({ state: 'unavailable' });
    };
    const timer = setTimeout(fail, 5000);
    signal.addEventListener('abort', abort, { once: true });
    img.onload = () => {
      const width = img.naturalWidth,
        height = img.naturalHeight;
      const timing = performance.getEntriesByName(url, 'resource').at(-1) as
        | PerformanceResourceTiming
        | undefined;
      const mime = (timing as (PerformanceResourceTiming & { contentType?: string }) | undefined)
        ?.contentType;
      const bytes = timing?.encodedBodySize,
        status = timing?.responseStatus;
      clean();
      resolve(
        width && height
          ? {
              state: 'decoded',
              width,
              height,
              ...(bytes ? { bytes } : {}),
              ...(mime ? { mime } : {}),
              ...(status ? { status } : {}),
              ...details,
            }
          : { state: 'unavailable' },
      );
    };
    img.onerror = fail;
    img.src = url;
  });
}
