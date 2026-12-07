import { db } from '../core/db';
import { combine, formatOf, type Asset, type Finding, type Session } from './model';
export const sessions = db.table<Session, string>('scanSessions');
export const assets = db.table<Asset, string>('assets');
const aliases = db.table<{ id: string; assetId: string }, string>('variants');
const sources = db.table('sources'),
  results = db.table('scanResults');
export async function record(id: string, tabId: number, rows: Finding[], documentId?: string) {
  return db.transaction('rw', [sessions, assets, aliases, sources, results], async () => {
    const session = await sessions.get(id),
      target = session?.targets.find((t) => t.id === tabId && t.state === 'running');
    if (
      !session ||
      session.state !== 'running' ||
      !target ||
      (documentId && documentId !== target.documentId)
    )
      throw new Error('This page no longer has an active scan.');
    const incoming = rows.map((row) => ({
      row,
      prefix: JSON.stringify([id, tabId, row.page]) + ':',
    }));
    const keys = [
      ...new Set(incoming.flatMap(({ row, prefix }) => row.variants.map((v) => prefix + v.url))),
    ];
    const links = await aliases.bulkGet(keys);
    const owners = new Map(
      links.flatMap((link) => (link ? [[link.id, link.assetId] as const] : [])),
    );
    const known = await assets.bulkGet([...new Set(owners.values())]);
    const groups = new Map(known.flatMap((asset) => (asset ? [[asset.id, asset] as const] : [])));
    const writes = new Map<string, Asset>(),
      changedLinks = new Map<string, string>();
    const added = new Set<string>(),
      removed = new Set<string>(),
      pages = new Set<string>();
    let count = session.count;
    for (const { row, prefix } of incoming) {
      const ids = new Set(row.variants.map((v) => owners.get(prefix + v.url)));
      const existing = [...ids].flatMap((id) => (id && groups.has(id) ? [groups.get(id)!] : []));
      const main = existing[0];
      if (!main && count >= session.options.limit) continue;
      const assetId = main?.id ?? crypto.randomUUID();
      const all = new Map<string, Finding['variants'][number]>();
      for (const v of [...existing.flatMap((a) => a.variants), ...row.variants]) {
        const old = all.get(v.url);
        all.set(v.url, old ? combine(old, v) : v);
      }
      const variants = [...all.values()];
      if (!main) {
        count++;
        added.add(assetId);
        pages.add(row.page);
      }
      const named =
        main && !main.variants.some((v) => new URL(v.url).pathname.endsWith('/' + main.name));
      const asset: Asset = {
        ...row,
        id: assetId,
        sessionId: id,
        tabId,
        sourceId: row.page,
        createdAt: main?.createdAt ?? Date.now(),
        name: named ? main.name : row.name,
        adapter: main?.adapter === 'Universal' ? row.adapter : (main?.adapter ?? row.adapter),
        variants,
        format: formatOf(variants[0]!),
      };
      writes.set(assetId, asset);
      groups.set(assetId, asset);
      for (const v of existing.length > 1 ? variants : row.variants) {
        const key = prefix + v.url;
        if (owners.get(key) !== assetId) {
          owners.set(key, assetId);
          changedLinks.set(key, assetId);
        }
      }
      for (const redundant of existing.slice(1)) {
        groups.delete(redundant.id);
        writes.delete(redundant.id);
        if (!added.delete(redundant.id)) removed.add(redundant.id);
        count--;
      }
    }
    // Resolve group overlaps in memory, then commit each table once per page batch.
    await Promise.all([
      assets.bulkPut([...writes.values()]),
      assets.bulkDelete([...removed]),
      aliases.bulkPut([...changedLinks].map(([id, assetId]) => ({ id, assetId }))),
      sources.bulkPut([...pages].map((page) => ({ id: page, domain: new URL(page).hostname }))),
      results.bulkPut([...added].map((assetId) => ({ sessionId: id, assetId }))),
      results.bulkDelete([...removed].map((assetId) => [id, assetId])),
    ]);
    if (count !== session.count) await sessions.update(id, { count });
    return { count, full: count >= session.options.limit };
  });
}
export function recentSessions() {
  return sessions.orderBy('startedAt').reverse().toArray();
}
