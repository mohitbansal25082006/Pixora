import type { Request } from './validation';
export type { Request } from './validation';
export const routeNames = [
  'Overview',
  'Discover',
  'Original Hunt',
  'Gallery',
  'Compare',
  'Downloads',
  'Studio',
  'GIF Studio',
  'Vault',
  'Collections',
  'Automations',
  'History',
  'Statistics',
  'Settings',
] as const;
export type Route = (typeof routeNames)[number];
export type Replies = {
  'scan.start': string;
  'scan.control': null;
  'workspace.open': null;
  'page.inspect': { domain: string; images: number; title: string };
  'runtime.check': { database: number; offscreen: string };
};
export const installed = () => typeof chrome !== 'undefined' && Boolean(chrome.runtime?.id);
export async function request<T extends Request>(message: T): Promise<Replies[T['type']]> {
  if (!installed()) throw new Error('Load Pixora as an extension to use browser integration.');
  const response = await chrome.runtime.sendMessage(message);
  if (!response?.ok) throw new Error(response?.error ?? 'The extension did not respond.');
  return response.value;
}
export function pageOrigin(url?: string) {
  try {
    const u = new URL(url ?? '');
    return ['http:', 'https:'].includes(u.protocol) ? u.origin : null;
  } catch {
    return null;
  }
}
export function trustedSurface(sender: { id?: string; url?: string }, id: string) {
  if (sender.id !== id || !sender.url) return false;
  try {
    const url = new URL(sender.url);
    return url.protocol === 'chrome-extension:' && url.hostname === id;
  } catch {
    return false;
  }
}
