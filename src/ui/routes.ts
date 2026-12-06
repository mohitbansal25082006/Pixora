import {
  LayoutDashboard,
  ScanLine,
  ScanEye,
  Images,
  Columns2,
  ArrowDownToLine,
  SlidersHorizontal,
  Clapperboard,
  Layers3,
  Folders,
  Workflow,
  History,
  ChartNoAxesColumn,
  Settings2,
} from 'lucide-react';
import type { Route } from '../core/messaging';
export const routes = {
  Overview: { icon: LayoutDashboard, group: 'Workspace' },
  Discover: { icon: ScanLine, group: 'Workspace' },
  'Original Hunt': { icon: ScanEye, group: 'Workspace' },
  Gallery: { icon: Images, group: 'Workspace' },
  Compare: { icon: Columns2, group: 'Workspace' },
  Downloads: { icon: ArrowDownToLine, group: 'Workspace' },
  Studio: { icon: SlidersHorizontal, group: 'Creative tools' },
  'GIF Studio': { icon: Clapperboard, group: 'Creative tools' },
  Vault: { icon: Layers3, group: 'Library' },
  Collections: { icon: Folders, group: 'Library' },
  Automations: { icon: Workflow, group: 'Library' },
  History: { icon: History, group: 'Library' },
  Statistics: { icon: ChartNoAxesColumn, group: 'Library' },
  Settings: { icon: Settings2, group: 'System' },
} satisfies Record<Route, { icon: typeof History; group: string }>;
export function routeFromHash(): Route {
  try {
    const name = decodeURIComponent(location.hash.slice(1)).split('/')[0] ?? '';
    return Object.hasOwn(routes, name) ? (name as Route) : 'Overview';
  } catch {
    return 'Overview';
  }
}
export const go = (route: Route, section?: string) => {
  location.hash = encodeURIComponent(route) + (section ? '/' + section : '');
};
export const shellInfo = {
  Discover: [
    2,
    'Image discovery',
    'Find image sources on the active webpage.',
    'Quick scan',
    'Scan settings',
    'Source inspector',
  ],
  'Original Hunt': [
    2,
    'Variant inspection',
    'Trace responsive variants and inspect their source evidence.',
    'Find variants',
    'Source evidence',
    'Quality comparison',
  ],
  Gallery: [
    3,
    'Image gallery',
    'Browse the images collected in your scan sessions.',
    'Select images',
    'Gallery filters',
    'Image details',
  ],
  Compare: [
    2,
    'Image comparison',
    'Inspect image variants side by side.',
    'Add variants',
    'Comparison mode',
    'Variant details',
  ],
  Downloads: [
    3,
    'Download queue',
    'Track original files from selection to completion.',
    'Queue downloads',
    'Queue controls',
    'Transfer details',
  ],
  Studio: [
    4,
    'Editing canvas',
    'Prepare a local, non-destructive image editing session.',
    'Import image',
    'Editing tools',
    'Image properties',
  ],
  'GIF Studio': [
    4,
    'Animation canvas',
    'Inspect frames, timing and playback in one place.',
    'Open animation',
    'Frame tools',
    'Animation properties',
  ],
  Vault: [
    3,
    'Asset library',
    'Organize your saved visual assets on this device.',
    'Add assets',
    'Library filters',
    'Asset details',
  ],
  Collections: [
    3,
    'Collection library',
    'Group images into reusable local collections.',
    'Create collection',
    'Collection filters',
    'Collection details',
  ],
  Automations: [
    5,
    'Workflow editor',
    'Connect triggers, conditions and image actions.',
    'Create workflow',
    'Workflow nodes',
    'Node properties',
  ],
} as const;
