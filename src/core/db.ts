import Dexie, { liveQuery, type Table } from 'dexie';
import { defaults, type Preferences } from './preferences';
import { paletteSchema, prefsSchema, readPreferences } from './validation';
import type { Palette } from './themes';
export type Activity = {
  id?: number;
  kind: 'Appearance' | 'Pixie' | 'Workspace' | 'Settings';
  title: string;
  time: number;
};
const schema = {
  assets: 'id, format, sourceId, createdAt',
  variants: 'id, assetId',
  sources: 'id, domain',
  scanSessions: 'id, startedAt',
  scanResults: '[sessionId+assetId], assetId',
  downloadJobs: 'id, state, createdAt',
  downloadAttempts: '++id, jobId',
  downloadHistory: 'id, completedAt',
  hashes: '[kind+value], assetId',
  duplicateGroups: 'id',
  collections: 'id, parentId',
  collectionAssets: '[collectionId+assetId], assetId',
  tags: 'id, name',
  assetTags: '[assetId+tagId], tagId',
  thumbnails: 'id, lastUsed',
  editorProjects: 'id, updatedAt',
  editorOperations: '++id, projectId',
  processingJobs: 'id, state',
  workflows: 'id',
  workflowRuns: 'id, workflowId',
  filterPresets: 'id',
  namingPresets: 'id',
  sitePreferences: 'origin',
  themes: 'name',
  mascotPreferences: 'id',
  statistics: 'id',
  settings: 'id',
  diagnostics: '++id, time',
};
export function database(name = 'pixora') {
  const db = new Dexie(name);
  db.version(1).stores(schema);
  db.version(2)
    .stores({ activity: '++id, time, kind' })
    .upgrade(async (tx) => {
      const old = await tx.table('settings').get('preferences');
      if (old)
        await tx.table('settings').put({ id: 'preferences', value: readPreferences(old.value) });
    });
  db.version(3).stores({
    assets: 'id, format, sourceId, createdAt, sessionId',
    scanSessions: 'id, startedAt, state',
  });
  return db;
}
export const db = database();
export const activity: Table<Activity, number> = db.table('activity');
export const presets: Table<Palette, string> = db.table('themes');
export async function preferences() {
  return readPreferences((await db.table('settings').get('preferences'))?.value);
}
async function appendActivity(kind: Activity['kind'], title: string) {
  await activity.add({ kind, title, time: Date.now() });
  const first = await activity.orderBy('id').reverse().offset(100).first();
  if (first?.id) await activity.where('id').belowOrEqual(first.id).delete();
}
export async function updatePreferences(
  patch: Partial<Preferences>,
  log?: Pick<Activity, 'kind' | 'title'>,
) {
  const validated = prefsSchema.partial().strict().parse(patch);
  await db.transaction('rw', db.table('settings'), activity, async () => {
    await db
      .table('settings')
      .put({ id: 'preferences', value: { ...(await preferences()), ...validated } });
    if (log) await appendActivity(log.kind, log.title);
  });
}
export async function saveTheme(theme: Palette) {
  const validated = paletteSchema.parse(theme);
  await db.transaction('rw', presets, db.table('settings'), activity, async () => {
    await presets.put(validated);
    await updatePreferences(
      { theme: validated },
      { kind: 'Appearance', title: 'Saved ' + validated.name },
    );
  });
}
export async function resetAppearance() {
  await updatePreferences(
    {
      theme: defaults.theme,
      font: defaults.font,
      density: defaults.density,
      scale: 1,
      spacing: 16,
      contrast: false,
      motion: 'System',
      intensity: 0.7,
    },
    { kind: 'Appearance', title: 'Restored appearance defaults' },
  );
}
export async function storageSummary() {
  const [assets, downloads, sessions, collections, estimate] = await Promise.all([
    db.table('assets').count(),
    db.table('downloadJobs').count(),
    db.table('scanSessions').count(),
    db.table('collections').count(),
    navigator.storage.estimate(),
  ]);
  return { assets, downloads, sessions, collections, bytes: estimate.usage ?? 0 };
}
export function subscribePreferences(
  next: (value: Preferences) => void,
  error: (cause: unknown) => void,
) {
  const sub = liveQuery(preferences).subscribe({ next, error });
  return () => sub.unsubscribe();
}
