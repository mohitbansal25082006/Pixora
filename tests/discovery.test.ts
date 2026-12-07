import { describe, expect, it } from 'vitest';
import {
  address,
  combine,
  cssUrls,
  ordered,
  quality,
  scanDefaults,
  srcset,
  type Session,
  type Variant,
} from '../src/discovery/model';
import { adapters, adapterFor, adapterUrls, resolveCDN } from '../src/discovery/adapters';
import { eventSchema, startSchema } from '../src/discovery/contracts';
import { assets, record, sessions } from '../src/discovery/store';
import { makeFinding } from '../src/discovery/extract';
import { headerFacts } from '../src/discovery/metadata';
describe('source evidence', () => {
  it('parses responsive sources with descriptors, comma transforms and embedded images', () => {
    expect(srcset('small.png 320w, large.png 2x')).toEqual(['small.png', 'large.png']);
    expect(srcset('small.png, large.png')).toEqual(['small.png', 'large.png']);
    expect(srcset('data:image/png;base64,AA== 1x, https://cdn.com/w_100,h_200/a.png 2x')).toEqual([
      'data:image/png;base64,AA==',
      'https://cdn.com/w_100,h_200/a.png',
    ]);
    expect(cssUrls('image-set("a.png" 1x, url("b.png") 2x), url(c.png)')).toEqual(
      expect.arrayContaining(['a.png', 'b.png', 'c.png']),
    );
  });
  it('limits page URLs and incoming session messages', () => {
    for (const u of [
      'javascript:void(0)',
      'file:///a',
      'https://u:p@a.test/x',
      'chrome://settings',
    ])
      expect(address(u)).toBeNull();
    expect(
      startSchema.safeParse({
        type: 'scan.start',
        mode: 'Deep Scan',
        options: { ...scanDefaults, limit: 0 },
      }).success,
    ).toBe(false);
    expect(
      eventSchema.safeParse({
        type: 'scan.event',
        kind: 'batch',
        id: crypto.randomUUID(),
        rows: [{}],
      }).success,
    ).toBe(false);
  });
  it('keeps checked dimensions and never recommends unreachable candidates', () => {
    const good: Variant = {
      url: 'https://sample.test/large.png',
      evidence: ['Declared original'],
      state: 'decoded',
      width: 1200,
      height: 800,
    };
    const bad: Variant = {
      url: 'https://sample.test/file.png',
      evidence: ['Declared original'],
      state: 'unavailable',
    };
    expect(ordered([bad, good])[0]).toEqual(good);
    expect(quality(bad)).toBe('Unavailable');
    expect(quality(good)).toBe('Verified Original');
    expect(combine(good, { ...bad, url: good.url })).toMatchObject({
      state: 'decoded',
      width: 1200,
    });
  });
});
describe('bundled adapter rules', () => {
  it.each(adapters)('matches $name and rejects impersonating hosts', (a) => {
    expect(adapterFor('www.' + a.hosts[0])).toEqual(a);
    expect(adapterFor(a.hosts[0] + '.other.test')).toBeUndefined();
    expect(a.gallery.length).toBeGreaterThan(0);
    const base = 'https://' + a.hosts[0] + '/',
      original = base + 'full.png',
      key = a.attributes[0]!;
    const values: Record<string, string> = {
      src: 'small.png',
      alt: 'Fixture photo',
      [key]: key === 'm' ? JSON.stringify({ murl: original }) : original,
    };
    const image = {
      ownerDocument: { location: new URL(base), URL: base },
      baseURI: base,
      localName: 'img',
      getAttribute: (k: string) => values[k] ?? null,
      hasAttribute: (k: string) => Object.hasOwn(values, k),
      closest: () => null,
    };
    const row = makeFinding(image as unknown as Element, true);
    expect(row?.variants.find((v) => v.url === original)?.evidence).toContain(a.name + ' metadata');
    expect(makeFinding(image as unknown as Element, false)?.adapter).toBe('Universal');
  });
  it('reads Bing and Amazon structured attributes as data', () => {
    expect(adapterUrls('m', '{"murl":"https://a.test/b.jpg"}')).toEqual(['https://a.test/b.jpg']);
    expect(adapterUrls('data-a-dynamic-image', '{"https://a.test/s.jpg":[20,20]}')).toEqual([
      'https://a.test/s.jpg',
    ]);
    expect(adapterUrls('m', 'invalid')).toEqual([]);
  });
  it.each([
    [
      'https://res.cloudinary.com/demo/image/upload/w_100,h_50/v12/photo.jpg',
      'https://res.cloudinary.com/demo/image/upload/v12/photo.jpg',
    ],
    ['https://photos.imgix.net/a.png?w=400&q=50', 'https://photos.imgix.net/a.png'],
    ['https://i0.wp.com/a.com/p.jpg?w=80', 'https://i0.wp.com/a.com/p.jpg'],
    ['https://cdn.shopify.com/a.jpg?v=15&width=100', 'https://cdn.shopify.com/a.jpg?v=15'],
    ['https://store.test/_next/image?url=%2Fa.webp&w=40&q=80', 'https://store.test/a.webp'],
    ['https://img.test/cdn-cgi/image/width=50/photos/a.jpg', 'https://img.test/photos/a.jpg'],
    [
      'https://lh3.googleusercontent.com/photo=w400-h100',
      'https://lh3.googleusercontent.com/photo=s0',
    ],
    [
      'https://pbs.twimg.com/media/id?format=jpg&name=small',
      'https://pbs.twimg.com/media/id?format=jpg&name=orig',
    ],
  ])('proposes a checkable public variant for %s', (url, expected) =>
    expect(resolveCDN(url)?.url).toBe(expected),
  );
  it.each([
    'https://a.imgix.net/x.jpg?w=30&s=abc',
    'https://cdn.shopify.com/a.jpg?width=20&unknown=yes',
    'https://res.cloudinary.com/demo/image/upload/s--test--/w_100/v1/a.jpg',
    'https://elsewhere.test/photo?w=10',
  ])('leaves unrelated or signed URL intact: %s', (url) => expect(resolveCDN(url)).toBeNull());
});
describe('original image headers', () => {
  it('reads actual bit depth, transparency and frame count from a PNG header', () => {
    const bytes = new Uint8Array(57),
      view = new DataView(bytes.buffer);
    bytes.set([137, 80, 78, 71]);
    view.setUint32(8, 13);
    bytes.set([73, 72, 68, 82], 12);
    bytes[24] = 16;
    bytes[25] = 6;
    view.setUint32(33, 8);
    bytes.set([97, 99, 84, 76], 37);
    view.setUint32(41, 4);
    expect(headerFacts(bytes)).toMatchObject({ bitDepth: 16, alpha: true, frames: 4 });
    expect(headerFacts(bytes.subarray(0, 20))).toEqual({});
  });
});
describe('persistent scan sessions', () => {
  it('merges bridging variants transactionally, retains distinct pages and rejects stale documents', async () => {
    const id = crypto.randomUUID(),
      page = 'https://fixture.test/',
      doc = crypto.randomUUID();
    const session: Session = {
      id,
      mode: 'Deep Scan',
      state: 'running',
      startedAt: 1,
      until: 20,
      paused: false,
      count: 0,
      options: scanDefaults,
      targets: [
        { id: 1, origin: 'https://fixture.test', label: page, state: 'running', documentId: doc },
      ],
    };
    await sessions.put(session);
    const row = (...urls: string[]) => ({
      name: 'Photo',
      page,
      adapter: 'Universal',
      variants: urls.map((s) => ({ url: page + s, evidence: ['HTML image'] })),
    });
    await Promise.all([record(id, 1, [row('a')], doc), record(id, 1, [row('b')], doc)]);
    expect((await sessions.get(id))?.count).toBe(2);
    await record(id, 1, [row('a', 'b')], doc);
    await record(id, 1, [{ ...row('a'), page: page + 'article' }], doc);
    expect(
      (await assets.where('sessionId').equals(id).toArray()).map((a) => a.variants.length).sort(),
    ).toEqual([1, 2]);
    await record(id, 1, [row('c'), row('d'), row('d', 'c', 'a'), row('c', 'e')], doc);
    const merged = await assets.where('sessionId').equals(id).toArray();
    expect(merged.map((a) => a.variants.length).sort()).toEqual([1, 5]);
    expect((await sessions.get(id))?.count).toBe(2);
    await expect(record(id, 1, [row('c')], 'stale')).rejects.toThrow();
    await sessions.update(id, { state: 'stopped' });
    await expect(record(id, 1, [row('c')], doc)).rejects.toThrow();
  });
});
