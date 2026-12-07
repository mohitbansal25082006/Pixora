import type { Variant } from './model';
export async function boundedBlob(response: Response, limit: number) {
  const reader = response.body?.getReader();
  if (!reader) return;
  if (Number(response.headers.get('Content-Length')) > limit) {
    await reader.cancel();
    return;
  }
  const chunks: ArrayBuffer[] = [];
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel();
      return;
    }
    chunks.push(value.slice().buffer);
  }
  return new Blob(chunks, { type: response.headers.get('Content-Type') ?? '' });
}
// Read bounded, same-origin originals in the page's access context. Other resources use browser image decoding.
export async function readOriginal(url: string, signal: AbortSignal) {
  if (!/^https?:/.test(url) || new URL(url).origin !== location.origin) return;
  const deadline = AbortSignal.any([signal, AbortSignal.timeout(4500)]);
  const response = await fetch(url, {
    mode: 'same-origin',
    credentials: 'same-origin',
    referrerPolicy: 'no-referrer',
    signal: deadline,
  });
  const mime = response.headers.get('Content-Type')?.split(';')[0]?.trim().toLowerCase();
  if (!response.ok || !mime?.startsWith('image/')) {
    await response.body?.cancel();
    return;
  }
  const blob = await boundedBlob(response, 8 * 1024 * 1024);
  if (!blob) return;
  const buffer = await blob.arrayBuffer();
  const details: Partial<Variant> = {
    ...headerFacts(new Uint8Array(buffer)),
    bytes: blob.size,
    status: response.status,
    mime,
  };
  if (crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', buffer);
    details.sha256 = Array.from(new Uint8Array(digest), (b) =>
      b.toString(16).padStart(2, '0'),
    ).join('');
  }
  return { blob, details };
}
export function headerFacts(b: Uint8Array): Partial<Variant> {
  const facts: Partial<Variant> = {};
  const view = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const tag = (i: number, n: number) => String.fromCharCode(...b.subarray(i, i + n));
  if (b.length >= 33 && b[0] === 137 && tag(1, 3) === 'PNG') {
    facts.bitDepth = b[24];
    facts.alpha = [4, 6].includes(b[25]!);
    facts.frames = 1;
    for (let off = 8; off + 12 <= b.length; ) {
      const n = view.getUint32(off),
        type = tag(off + 4, 4);
      if (off + 12 + n > b.length) break;
      if (type === 'acTL' && n >= 8) facts.frames = view.getUint32(off + 8);
      if (type === 'tRNS') facts.alpha = true;
      if (type === 'iCCP') facts.profile = 'Embedded ICC';
      if (type === 'sRGB' && !facts.profile) facts.profile = 'sRGB';
      if (type === 'eXIf') facts.exif = true;
      off += 12 + n;
    }
  } else if (tag(0, 4) === 'RIFF' && tag(8, 4) === 'WEBP') {
    let frames = 0;
    for (let off = 12; off + 8 <= b.length; ) {
      const n = view.getUint32(off + 4, true),
        type = tag(off, 4);
      if (off + 8 + n > b.length) break;
      if (type === 'ANMF') frames++;
      if (type === 'ALPH' || (type === 'VP8X' && b[off + 8]! & 16)) facts.alpha = true;
      if (type === 'ICCP') facts.profile = 'Embedded ICC';
      if (type === 'EXIF') facts.exif = true;
      off += 8 + n + (n % 2);
    }
    facts.frames = frames || 1;
  } else if (tag(0, 3) === 'GIF' && b.length >= 13) {
    let off = 13 + (b[10]! & 128 ? 3 * 2 ** ((b[10]! & 7) + 1) : 0),
      frames = 0;
    const blocks = () => {
      while (off < b.length) {
        const n = b[off++]!;
        if (!n) break;
        off += n;
      }
    };
    while (off < b.length) {
      const type = b[off++];
      if (type === 33) {
        const ext = b[off++];
        if (ext === 249 && b[off] === 4 && b[off + 1]! & 1) facts.alpha = true;
        blocks();
      } else if (type === 44 && off + 9 <= b.length) {
        const packed = b[off + 8]!;
        off += 9 + (packed & 128 ? 3 * 2 ** ((packed & 7) + 1) : 0);
        off++;
        blocks();
        frames++;
      } else break;
    }
    if (frames) facts.frames = frames;
  } else if (b[0] === 255 && b[1] === 216) {
    let off = 2;
    while (off + 4 <= b.length && b[off] === 255) {
      const type = b[off + 1]!,
        len = view.getUint16(off + 2);
      if (type === 218 || len < 2 || off + 2 + len > b.length) break;
      if ([192, 193, 194].includes(type)) facts.bitDepth = b[off + 4];
      if (type === 225 && tag(off + 4, 4) === 'Exif') facts.exif = true;
      if (type === 226 && tag(off + 4, 11) === 'ICC_PROFILE') facts.profile = 'Embedded ICC';
      off += len + 2;
    }
  }
  return facts;
}
