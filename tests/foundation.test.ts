import { readPreferences, paletteSchema, themeFile, requestSchema } from '../src/core/validation';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import Dexie from 'dexie';
import {
  activity,
  database,
  db,
  preferences,
  presets,
  saveTheme,
  updatePreferences,
} from '../src/core/db';
import { defaults } from '../src/core/preferences';
import { themes, foreground } from '../src/core/themes';
import { pageOrigin, trustedSurface } from '../src/core/messaging';
import { transition } from '../src/core/events';

describe('Spectrum and inter-context contracts', () => {
  it('provides twenty distinct, valid, exportable palettes', () => {
    expect(new Set(themes.map((t) => t.name)).size).toBe(20);
    for (const theme of themes) {
      expect(themeFile.parse({ format: 'pixora-theme', version: 1, theme }).theme).toEqual(theme);
    }
  });
  it('rejects malformed colors, extra properties and unknown theme versions', () => {
    expect(paletteSchema.safeParse({ ...themes[0], accent: 'url(example)' }).success).toBe(false);
    expect(
      themeFile.safeParse({ format: 'pixora-theme', version: 2, theme: themes[0] }).success,
    ).toBe(false);
    expect(paletteSchema.safeParse({ ...themes[0], extra: 1 }).success).toBe(false);
    expect(foreground('#000000')).toBe('#ffffff');
    expect(foreground('#ffffff')).toBe('#101016');
  });
  it('recovers valid settings independently from legacy or invalid values', () => {
    expect(readPreferences({ theme: null, density: 'Compact', size: 9 })).toMatchObject({
      theme: defaults.theme,
      density: 'Compact',
      size: 1,
    });
  });
  it('restricts routes, senders and optional site origins', () => {
    expect(requestSchema.safeParse({ type: 'workspace.open', route: 'Unknown' }).success).toBe(
      false,
    );
    expect(requestSchema.safeParse({ type: 'page.inspect', tabId: 1 }).success).toBe(false);
    expect(pageOrigin('https://example.com/private?a=1')).toBe('https://example.com');
    expect(pageOrigin('file:///x')).toBeNull();
    expect(trustedSurface({ id: 'abc', url: 'https://example.com' }, 'abc')).toBe(false);
    expect(trustedSurface({ id: 'abc', url: 'chrome-extension://abc/popup.html' }, 'abc')).toBe(
      true,
    );
  });
  it('prioritizes required states and coalesces duplicate gestures', () => {
    const idle = { mood: 'idle' as const, until: 0 };
    const warning = transition(idle, 'error', 10);
    expect(transition(warning, 'curious', 20)).toBe(warning);
    expect(transition(warning, 'error', 30)).toBe(warning);
    expect(transition(warning, 'greeting', 3600).mood).toBe('greeting');
  });
});
describe('local persistence', () => {
  beforeEach(async () => {
    await db.table('settings').clear();
    await activity.clear();
    await presets.clear();
  });
  afterAll(() => db.close());
  it('merges simultaneous writes and commits activity with preferences', async () => {
    await Promise.all([
      updatePreferences({ scale: 1.15 }),
      updatePreferences({ density: 'Compact' }, { title: 'Compact layout', kind: 'Settings' }),
    ]);
    expect(await preferences()).toMatchObject({ scale: 1.15, density: 'Compact' });
    expect(await activity.count()).toBe(1);
  });
  it('rolls back invalid requests and saves validated custom themes', async () => {
    await expect(updatePreferences({ spacing: -2 })).rejects.toThrow();
    expect(await preferences()).toEqual(defaults);
    const theme = { ...themes[0]!, name: 'Custom' };
    await saveTheme(theme);
    expect((await preferences()).theme).toEqual(theme);
    expect(await presets.get('Custom')).toEqual(theme);
  });
  it('bounds the local change history', async () => {
    for (let i = 0; i < 105; i++)
      await updatePreferences(
        { collapsed: i % 2 === 0 },
        { kind: 'Settings', title: 'Change ' + i },
      );
    expect(await activity.count()).toBe(100);
  });
  it('migrates a version-one database without losing asset records', async () => {
    const name = 'pixora-migration-test',
      old = new Dexie(name);
    old.version(1).stores({ settings: 'id', assets: 'id,format,sourceId,createdAt' });
    await old.table('settings').put({ id: 'preferences', value: { density: 'Compact' } });
    await old.table('assets').put({ id: 'sample', format: 'PNG' });
    old.close();
    const upgraded = database(name);
    await upgraded.open();
    expect(await upgraded.table('assets').get('sample')).toMatchObject({ format: 'PNG' });
    expect((await upgraded.table('settings').get('preferences')).value).toMatchObject({
      density: 'Compact',
      theme: defaults.theme,
    });
    await upgraded.delete();
  });
});
