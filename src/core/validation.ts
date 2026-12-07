import { z } from 'zod';
import { skins, graphics, defaults, type Preferences } from './preferences';
import { routeNames } from './messaging';
import { startSchema, stopSchema } from '../discovery/contracts';
export const hex = z.string().regex(/^#[0-9a-f]{6}$/i);
export const paletteSchema = z
  .object({
    name: z.string().trim().min(1).max(48),
    bg: hex,
    surface: hex,
    text: hex,
    border: hex,
    accent: hex,
    secondary: hex,
    radius: z.number().int().min(0).max(28),
    glow: z.number().min(0).max(1),
    glass: z.number().min(0.55).max(1),
    blur: z.number().int().min(0).max(24),
    shadow: z.number().min(0).max(1),
    angle: z.number().int().min(0).max(360),
  })
  .strict();
export const themeFile = z
  .object({ format: z.literal('pixora-theme'), version: z.literal(1), theme: paletteSchema })
  .strict();
export const prefsSchema = z.object({
  theme: paletteSchema,
  density: z.enum(['Comfortable', 'Compact', 'Spacious']),
  font: z.enum(['Spectrum', 'System', 'Monospace']),
  scale: z.number().min(0.85).max(1.3),
  spacing: z.number().int().min(8).max(28),
  motion: z.enum(['System', 'Reduced', 'Full']),
  intensity: z.number().min(0).max(1),
  contrast: z.boolean(),
  graphics: z.enum(graphics),
  skin: z.enum(skins),
  mascot: z.enum(['Auto', '2D', 'Hidden']),
  eyes: hex,
  material: z.enum(['Ceramic', 'Metal', 'Satin']),
  size: z.number().min(0.7).max(1.2),
  particles: z.boolean(),
  antenna: z.boolean(),
  ambient: z.boolean(),
  onboarded: z.boolean(),
  collapsed: z.boolean(),
  shortcut: z.enum(['K', 'J', 'Space']),
  scanMode: z.enum(['Quick', 'Deep']),
  naming: z.enum(['Original filename', 'Domain and filename']),
});
export function readPreferences(input: unknown): Preferences {
  const result = { ...defaults };
  if (input && typeof input === 'object')
    for (const [key, schema] of Object.entries(prefsSchema.shape)) {
      const parsed = schema.safeParse(Reflect.get(input, key));
      if (parsed.success) Object.assign(result, { [key]: parsed.data });
    }
  return result;
}
export const requestSchema = z.discriminatedUnion('type', [
  startSchema,
  stopSchema,
  z.object({ type: z.literal('workspace.open'), route: z.enum(routeNames) }).strict(),
  z.object({ type: z.literal('page.inspect') }).strict(),
  z.object({ type: z.literal('runtime.check') }).strict(),
]);
export type Palette = z.infer<typeof paletteSchema>;
export type StoredPreferences = z.infer<typeof prefsSchema>;
export type Request = z.infer<typeof requestSchema>;
