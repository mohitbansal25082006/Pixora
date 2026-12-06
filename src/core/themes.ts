import type { Palette } from './validation';
export type { Palette } from './validation';
const colors = [
  ['Obsidian', '#0c0d12', '#17181f', '#f3f1fa', '#2b2c37', '#a793f7', '#78d5d7'],
  ['Midnight Violet', '#0e0e15', '#191820', '#f6f4fb', '#302e3c', '#ac94ff', '#6ed8dd'],
  ['Aurora', '#091616', '#132525', '#e8fbf6', '#2b433f', '#63e9b9', '#b7a3ff'],
  ['Cyberpunk', '#140d20', '#251831', '#fff4fc', '#523247', '#ff69cf', '#76f3ea'],
  ['Arctic', '#e8f3fa', '#f9fdff', '#173749', '#a8cbd6', '#206684', '#584db4'],
  ['Tokyo Night', '#171827', '#22253b', '#e1e8ff', '#383f5b', '#9ba9ff', '#78d8ff'],
  ['Ocean Depth', '#06151f', '#102534', '#e5f7ff', '#294554', '#55c7ec', '#80eacf'],
  ['Emerald', '#091811', '#14261d', '#e8f8ef', '#31483c', '#73d69b', '#bfd779'],
  ['Crimson', '#1a0c14', '#2b1721', '#fff0f2', '#51323d', '#ff8e9e', '#eca57f'],
  ['Cosmic', '#120e22', '#231a36', '#f6edff', '#403452', '#c79aff', '#8ab8ff'],
  ['Solar', '#21190c', '#312619', '#fff4d8', '#51412a', '#ffcb65', '#faa37a'],
  ['Graphite', '#131414', '#212323', '#f2f3f3', '#3b3e3d', '#c3c9c7', '#88c9bb'],
  ['AMOLED Black', '#000000', '#101010', '#ffffff', '#3b3b3b', '#c6b8ff', '#80dbef'],
  ['Nord', '#262d3b', '#303948', '#eceff4', '#485569', '#91ccdc', '#c5a6c6'],
  ['Sunset', '#21131b', '#32212a', '#fff0e7', '#563844', '#ffae88', '#eba1cd'],
  ['Frosted Glass', '#e9ecf7', '#fafbff', '#273449', '#b7bed3', '#5364ae', '#326e81'],
  ['Lavender', '#f3ecfb', '#fdf8ff', '#392c47', '#cebcdc', '#7848a4', '#a24476'],
  ['Pearl Light', '#f4f2ee', '#fffefa', '#322e36', '#cfc8c0', '#725299', '#34716e'],
  ['Minimal Light', '#f6f7f8', '#ffffff', '#1c242c', '#cbd0d4', '#3e556e', '#3d746d'],
  ['Retro Pixel', '#101a19', '#1e2a28', '#ebf8cc', '#415348', '#b7e777', '#ffba70'],
] as const;
export const themes: Palette[] = colors.map(
  ([name, bg, surface, text, border, accent, secondary]) => ({
    name,
    bg,
    surface,
    text,
    border,
    accent,
    secondary,
    radius: name === 'Retro Pixel' ? 4 : 16,
    glow: 0.4,
    glass: name === 'Frosted Glass' ? 0.65 : 0.96,
    blur: 12,
    shadow: 0.26,
    angle: 125,
  }),
);
export const defaultTheme = themes[1]!;
export function foreground(hexColor: string) {
  const values = [1, 3, 5]
    .map((start) => parseInt(hexColor.slice(start, start + 2), 16) / 255)
    .map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4));
  return values[0]! * 0.2126 + values[1]! * 0.7152 + values[2]! * 0.0722 > 0.179
    ? '#101016'
    : '#ffffff';
}
