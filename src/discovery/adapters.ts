import { address } from './model';
export type Adapter = { name: string; hosts: string[]; gallery: string; attributes: string[] };
const rule = (
  name: string,
  hosts: string,
  gallery: string,
  attributes = 'data-full,data-original',
): Adapter => ({ name, hosts: hosts.split(' '), gallery, attributes: attributes.split(',') });
export const adapters = [
  rule(
    'Google Images',
    'google.com google.co.uk google.co.in',
    '[data-docid],[data-ri]',
    'data-iurl,data-ou',
  ),
  rule('Bing Images', 'bing.com', 'a.iusc', 'm'),
  rule(
    'Unsplash',
    'unsplash.com',
    'figure,[data-test="photo-grid-single-col-figure"]',
    'data-full-src',
  ),
  rule('Pexels', 'pexels.com', 'article,figure'),
  rule('Pixabay', 'pixabay.com', 'figure,[class*="container"]', 'data-lazy-src,data-large'),
  rule('Pinterest', 'pinterest.com pin.it', '[data-test-id*="pin"]', 'data-pin-media,data-src'),
  rule('Instagram', 'instagram.com', 'article,[role="presentation"]'),
  rule('Reddit', 'reddit.com redd.it', 'shreddit-post,figure'),
  rule('X', 'x.com twitter.com', '[data-testid="tweetPhoto"]'),
  rule('Tumblr', 'tumblr.com', 'figure,article'),
  rule('Facebook', 'facebook.com', '[role="article"],[data-pagelet*="Photo"]'),
  rule('Behance', 'behance.net', '[class*="Project"],figure', 'data-hd-src,data-src'),
  rule('Dribbble', 'dribbble.com', '[class*="shot"],figure'),
  rule('ArtStation', 'artstation.com', '[class*="artwork"],figure'),
  rule('DeviantArt', 'deviantart.com', '[data-hook*="deviation"],figure'),
  rule('GIPHY', 'giphy.com', '[class*="gif"],figure', 'data-original,data-gif'),
  rule('Tenor', 'tenor.com', '.Gif,figure', 'data-original,data-src'),
  rule(
    'Amazon',
    'amazon.com amazon.in amazon.co.uk amazon.de',
    '[id="altImages"],[id="imgTagWrapperId"]',
    'data-old-hires,data-a-dynamic-image',
  ),
  rule('Flipkart', 'flipkart.com', '[class*="gallery"],picture', 'data-zoom-image,data-src'),
  rule(
    'Shopify',
    'myshopify.com',
    '[data-product-media],product-gallery,media-gallery',
    'data-zoom,data-zoom-image',
  ),
  rule('Flickr', 'flickr.com', '[class*="photo-list"],figure', 'data-original,data-defer-src'),
  rule(
    'Wallpaper galleries',
    'wallhaven.cc wallpaperswide.com',
    '.thumb,figure',
    'data-src,data-full',
  ),
  rule(
    'Design resources',
    'iconfinder.com svgrepo.com',
    'figure,[class*="icon-preview"]',
    'data-original,data-src',
  ),
];
export const gallerySelector =
  'picture,figure,[role="listbox"],[aria-roledescription="carousel" i],[class*="gallery" i],[class*="carousel" i],[class*="slider" i],[class*="slideshow" i],[data-gallery],.swiper';
export function adapterFor(host: string) {
  return adapters.find((a) => a.hosts.some((h) => host === h || host.endsWith('.' + h)));
}
export function adapterUrls(attr: string, value: string) {
  if (attr === 'm' || attr === 'data-a-dynamic-image') {
    try {
      const data = JSON.parse(value);
      return attr === 'm'
        ? [data?.murl].filter((x): x is string => typeof x === 'string')
        : Object.keys(data).slice(0, 24);
    } catch {
      return [];
    }
  }
  return [value];
}
const namingAttributes: Record<string, string[]> = {
  Pinterest: ['data-pin-description', 'data-pin-title'],
  Amazon: ['data-asin'],
  Flickr: ['data-title', 'data-photo-id'],
  Reddit: ['post-title'],
  Shopify: ['data-media-alt', 'data-product-title'],
  'Google Images': ['data-pt', 'data-docid'],
  GIPHY: ['data-gif-title'],
  Tenor: ['data-title'],
  Behance: ['data-project-title'],
};
export function platformName(el: Element, profile?: Adapter) {
  if (!profile) return;
  for (const attr of namingAttributes[profile.name] ?? []) {
    const name = el
      .closest('[' + attr + ']')
      ?.getAttribute(attr)
      ?.trim();
    if (name) return name;
  }
  if (profile.name === 'Bing Images') {
    try {
      const name = JSON.parse(el.closest('a.iusc')?.getAttribute('m') ?? '{}').t;
      if (typeof name === 'string') return name;
    } catch {
      /* Incomplete search result */
    }
  }
}
// Only recognizable public sizing operations are eligible. Unknown query parameters and signed paths stay intact.
export function resolveCDN(url: string): { url: string; reason: string } | null {
  if (!/^https?:/i.test(url)) return null;
  const u = new URL(url),
    host = u.hostname,
    keys = [...u.searchParams.keys()];
  if (
    keys.some((k) => /sign|token|auth|expires|policy|^s$|key|secure|^x-/i.test(k)) ||
    /\/s--[^/]+--\/|\/(?:private|authenticated)\//i.test(u.pathname)
  )
    return null;
  let result: string | undefined,
    provider = '';
  if (u.pathname === '/_next/image' && keys.every((k) => ['url', 'w', 'q'].includes(k))) {
    result = address(u.searchParams.get('url'), u.origin) ?? undefined;
    provider = 'Next.js';
  } else if (u.pathname.startsWith('/cdn-cgi/image/') && !u.search) {
    result =
      address(u.pathname.replace(/^\/cdn-cgi\/image\/[^/]+\//, ''), u.origin + '/') ?? undefined;
    provider = 'Cloudflare';
  } else if (host === 'res.cloudinary.com' && !u.search) {
    const path = u.pathname.replace(
      /(\/image\/upload\/)(?:(?:(?:w|h|q|f|c|dpr)_[a-z0-9.]+,?)+\/)+(?=v\d+\/)/i,
      '$1',
    );
    if (path !== u.pathname) result = u.origin + path;
    provider = 'Cloudinary';
  } else if (
    host.endsWith('.imgix.net') ||
    host === 'images.unsplash.com' ||
    host === 'cdn.shopify.com' ||
    host.endsWith('.myshopify.com') ||
    (u.pathname.startsWith('/cdn/shop/') && /\/(?:files|products)\//.test(u.pathname)) ||
    /^i[0-3]\.wp\.com$/.test(host)
  ) {
    const shop = host.includes('shopify') || u.pathname.startsWith('/cdn/shop/');
    const wp = host.endsWith('.wp.com');
    provider = shop ? 'Shopify' : wp ? 'WordPress' : 'Imgix';
    const allowed = shop
      ? ['width', 'height', 'crop', 'v']
      : wp
        ? ['w', 'h', 'resize', 'fit', 'quality', 'ssl']
        : ['w', 'h', 'q', 'fit', 'crop', 'auto', 'fm', 'dpr', 'ixlib', 'ixid'];
    if (keys.every((k) => allowed.includes(k))) {
      for (const k of keys)
        if (!['v', 'ssl', 'ixlib', 'ixid'].includes(k)) u.searchParams.delete(k);
      result = u.href;
    }
  } else if (
    (host.endsWith('.googleusercontent.com') || host.endsWith('.ggpht.com')) &&
    !u.search &&
    /=([sw]\d+)(-[\w-]+)?$/.test(u.pathname)
  ) {
    result = u.origin + u.pathname.replace(/=([sw]\d+)(-[\w-]+)?$/, '=s0');
    provider = 'Google Images';
  } else if (
    host === 'pbs.twimg.com' &&
    u.searchParams.has('name') &&
    keys.every((k) => ['format', 'name'].includes(k))
  ) {
    u.searchParams.set('name', 'orig');
    result = u.href;
    provider = 'X';
  }
  return result && result !== url && /^https?:/.test(result)
    ? { url: result, reason: 'CDN · ' + provider }
    : null;
}
