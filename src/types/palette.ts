export type WorkspaceTab = 'generator' | 'mixer' | 'contrast' | 'saved' | 'tutorial';

export type GeneratorMode = 'harmony' | 'rgb' | 'dark' | 'gradient' | 'dark-gradient';

export type HarmonyRule =
  | 'analogous'
  | 'complementary'
  | 'triadic'
  | 'split-complementary'
  | 'tetradic'
  | 'monochromatic'
  | 'pastel'
  | 'editorial';

export type GradientKind = 'linear' | 'radial' | 'conic';

export type ColorFormat = 'hex' | 'rgb' | 'hsl' | 'oklch';

export type MixSpace = 'oklch' | 'hsl' | 'rgb';

export type VisionMode =
  | 'normal'
  | 'protanopia'
  | 'deuteranopia'
  | 'tritanopia'
  | 'achromatopsia';

export interface SwatchItem {
  id: string;
  kind: 'solid';
  hex: string;
  locked: boolean;
}

export interface GradientItem {
  id: string;
  kind: 'gradient';
  gradientType: GradientKind;
  angle: number;
  stops: string[];
  locked: boolean;
}

export type PaletteItem = SwatchItem | GradientItem;

export interface SavedPalette {
  id: string;
  name: string;
  mode: GeneratorMode;
  createdAt: string;
  items: PaletteItem[];
}

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
}

export interface OklchColor {
  l: number;
  c: number;
  h: number;
}
