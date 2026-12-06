import { defaultTheme } from './themes';
import type { StoredPreferences } from './validation';
export type Preferences = StoredPreferences;
export const skins = [
  'Classic Violet',
  'Neon Cyber',
  'Arctic Frost',
  'Obsidian',
  'Crystal',
  'Ocean',
  'Solar Gold',
  'Retro Pixel',
  'Cosmic',
  'Minimal Monochrome',
] as const;
export const skinColors = [
  '#a78af9',
  '#50efb2',
  '#b5e6ff',
  '#636778',
  '#c3bdff',
  '#529adf',
  '#f4c66a',
  '#a8d679',
  '#db98e7',
  '#dfdfe5',
];
export const graphics = ['Automatic', 'Ultra', 'High', 'Balanced', 'Performance', 'Eco'] as const;
export const defaults: Preferences = {
  theme: defaultTheme,
  density: 'Comfortable',
  font: 'Spectrum',
  scale: 1,
  spacing: 16,
  motion: 'System',
  intensity: 0.7,
  contrast: false,
  graphics: 'Automatic',
  skin: 'Classic Violet',
  mascot: 'Auto',
  eyes: '#86ffef',
  material: 'Ceramic',
  size: 1,
  particles: true,
  antenna: true,
  ambient: true,
  onboarded: false,
  collapsed: false,
  shortcut: 'K',
  scanMode: 'Quick',
  naming: 'Original filename',
};
