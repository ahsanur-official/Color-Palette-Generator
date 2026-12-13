import type {
  ColorFormat,
  GeneratorMode,
  GradientItem,
  GradientKind,
  HarmonyRule,
  HslColor,
  MixSpace,
  OklchColor,
  PaletteItem,
  RgbColor,
  SwatchItem,
  VisionMode,
} from '../types/palette';

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export function normalizeHex(input: string): string {
  const cleaned = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return (
      '#' +
      cleaned
        .split('')
        .map((ch) => ch + ch)
        .join('')
        .toUpperCase()
    );
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return '#' + cleaned.toUpperCase();
  }
  return '#1E293B';
}

export function hexToRgb(hex: string): RgbColor {
  const norm = normalizeHex(hex).slice(1);
  const num = parseInt(norm, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function rgbToHsl({ r, g, b }: RgbColor): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));

  if (d !== 0) {
    switch (max) {
      case rn:
        h = ((gn - bn) / d + (gn < bn ? 6 : 0)) * 60;
        break;
      case gn:
        h = ((bn - rn) / d + 2) * 60;
        break;
      default:
        h = ((rn - gn) / d + 4) * 60;
        break;
    }
  }

  return {
    h: Math.round(h) % 360,
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToRgb({ h, s, l }: HslColor): RgbColor {
  const hh = ((h % 360) + 360) % 360;
  const sn = clamp(s, 0, 100) / 100;
  const ln = clamp(l, 0, 100) / 100;

  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hh / 60) % 2) - 1));
  const m = ln - c / 2;

  let r1 = 0;
  let g1 = 0;
  let b1 = 0;

  if (hh < 60) {
    [r1, g1, b1] = [c, x, 0];
  } else if (hh < 120) {
    [r1, g1, b1] = [x, c, 0];
  } else if (hh < 180) {
    [r1, g1, b1] = [0, c, x];
  } else if (hh < 240) {
    [r1, g1, b1] = [0, x, c];
  } else if (hh < 300) {
    [r1, g1, b1] = [x, 0, c];
  } else {
    [r1, g1, b1] = [c, 0, x];
  }

  return {
    r: Math.round((r1 + m) * 255),
    g: Math.round((g1 + m) * 255),
    b: Math.round((b1 + m) * 255),
  };
}

export function hslToHex(hsl: HslColor): string {
  return rgbToHex(hslToRgb(hsl));
}

function srgbToLinear(c: number): number {
  const v = c / 255;
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function linearToSrgb(v: number): number {
  const clamped = clamp(v, 0, 1);
  const s = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
  return Math.round(clamp(s, 0, 1) * 255);
}

export function rgbToOklch(rgb: RgbColor): OklchColor {
  const lr = srgbToLinear(rgb.r);
  const lg = srgbToLinear(rgb.g);
  const lb = srgbToLinear(rgb.b);

  const l = 0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb;
  const m = 0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb;
  const s = 0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb;

  const l_ = Math.cbrt(l);
  const m_ = Math.cbrt(m);
  const s_ = Math.cbrt(s);

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const b = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;

  const C = Math.sqrt(a * a + b * b);
  let H = (Math.atan2(b, a) * 180) / Math.PI;
  if (H < 0) H += 360;

  return {
    l: Number(clamp(L, 0, 1).toFixed(3)),
    c: Number(clamp(C, 0, 0.4).toFixed(3)),
    h: C < 0.0005 ? 0 : Math.round(H) % 360,
  };
}

export function oklchToRgb({ l, c, h }: OklchColor): RgbColor {
  const rad = (h * Math.PI) / 180;
  const a = c * Math.cos(rad);
  const b = c * Math.sin(rad);

  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;

  const lv = l_ * l_ * l_;
  const mv = m_ * m_ * m_;
  const sv = s_ * s_ * s_;

  const lr = +4.0767416621 * lv - 3.3077115913 * mv + 0.2309699292 * sv;
  const lg = -1.2684380046 * lv + 2.6097574011 * mv - 0.3413193965 * sv;
  const lb = -0.0041960863 * lv - 0.7034186147 * mv + 1.707614701 * sv;

  return {
    r: linearToSrgb(lr),
    g: linearToSrgb(lg),
    b: linearToSrgb(lb),
  };
}

export function formatColor(hex: string, format: ColorFormat): string {
  const norm = normalizeHex(hex);
  if (format === 'hex') return norm;
  const rgb = hexToRgb(norm);
  if (format === 'rgb') return `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
  if (format === 'hsl') {
    const hsl = rgbToHsl(rgb);
    return `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
  }
  const oklch = rgbToOklch(rgb);
  return `oklch(${(oklch.l * 100).toFixed(1)}% ${oklch.c.toFixed(3)} ${oklch.h})`;
}

export function buildGradientCss(gradientType: GradientKind, angle: number, stops: string[]): string {
  const list = stops.join(', ');
  if (gradientType === 'linear') {
    return `linear-gradient(${angle}deg, ${list})`;
  }
  if (gradientType === 'radial') {
    return `radial-gradient(circle at center, ${list})`;
  }
  return `conic-gradient(from ${angle}deg at 50% 50%, ${list})`;
}

export function getRelativeLuminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getRelativeLuminance(hex1);
  const l2 = getRelativeLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

export function getAdaptiveInk(hex: string): '#0F1117' | '#FFFFFF' {
  const contrastDark = getContrastRatio(hex, '#0F1117');
  const contrastWhite = getContrastRatio(hex, '#FFFFFF');
  return contrastDark >= contrastWhite ? '#0F1117' : '#FFFFFF';
}

export function getWcagAssessment(ratio: number) {
  return {
    aaNormal: ratio >= 4.5,
    aaLarge: ratio >= 3,
    aaaNormal: ratio >= 7,
    aaaLarge: ratio >= 4.5,
    summary: ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA Large' : 'Fail',
  };
}

export function simulateVision(hex: string, mode: VisionMode): string {
  if (mode === 'normal') return normalizeHex(hex);
  const { r, g, b } = hexToRgb(hex);
  const lr = srgbToLinear(r);
  const lg = srgbToLinear(g);
  const lb = srgbToLinear(b);

  let mr = lr;
  let mg = lg;
  let mb = lb;

  if (mode === 'protanopia') {
    mr = 0.152286 * lr + 1.052583 * lg - 0.204868 * lb;
    mg = 0.114503 * lr + 0.786281 * lg + 0.099216 * lb;
    mb = -0.003882 * lr - 0.048116 * lg + 1.051998 * lb;
  } else if (mode === 'deuteranopia') {
    mr = 0.367322 * lr + 0.860646 * lg - 0.227968 * lb;
    mg = 0.280085 * lr + 0.672501 * lg + 0.047413 * lb;
    mb = -0.01182 * lr + 0.04294 * lg + 0.968881 * lb;
  } else if (mode === 'tritanopia') {
    mr = 1.255528 * lr - 0.076749 * lg - 0.178779 * lb;
    mg = -0.078411 * lr + 0.930809 * lg + 0.147602 * lb;
    mb = 0.004733 * lr + 0.691367 * lg + 0.3039 * lb;
  } else if (mode === 'achromatopsia') {
    const lum = 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
    mr = lum;
    mg = lum;
    mb = lum;
  }

  return rgbToHex({
    r: linearToSrgb(mr),
    g: linearToSrgb(mg),
    b: linearToSrgb(mb),
  });
}

export function mixColors(hex1: string, hex2: string, ratio: number, space: MixSpace): string {
  const t = clamp(ratio, 0, 1);
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);

  if (space === 'rgb') {
    return rgbToHex({
      r: rgb1.r + (rgb2.r - rgb1.r) * t,
      g: rgb1.g + (rgb2.g - rgb1.g) * t,
      b: rgb1.b + (rgb2.b - rgb1.b) * t,
    });
  }

  if (space === 'hsl') {
    const h1 = rgbToHsl(rgb1);
    const h2 = rgbToHsl(rgb2);
    let dh = h2.h - h1.h;
    if (dh > 180) dh -= 360;
    if (dh < -180) dh += 360;
    return hslToHex({
      h: (h1.h + dh * t + 360) % 360,
      s: h1.s + (h2.s - h1.s) * t,
      l: h1.l + (h2.l - h1.l) * t,
    });
  }

  // OKLCH perceptual interpolation
  const o1 = rgbToOklch(rgb1);
  const o2 = rgbToOklch(rgb2);
  let dh = o2.h - o1.h;
  if (o1.c < 0.004) dh = 0;
  else if (o2.c < 0.004) dh = 0;
  else {
    if (dh > 180) dh -= 360;
    if (dh < -180) dh += 360;
  }
  const baseH = o1.c < 0.004 ? o2.h : o1.h;

  return rgbToHex(
    oklchToRgb({
      l: o1.l + (o2.l - o1.l) * t,
      c: o1.c + (o2.c - o1.c) * t,
      h: (baseH + dh * t + 360) % 360,
    }),
  );
}

export function generateMixScale(hex1: string, hex2: string, steps: number, space: MixSpace): string[] {
  const count = clamp(Math.round(steps), 2, 12);
  return Array.from({ length: count }, (_, idx) => mixColors(hex1, hex2, idx / (count - 1), space));
}

export function generateTintShadeScale(hex: string): { step: number; hex: string }[] {
  const base = hexToRgb(hex);
  const hsl = rgbToHsl(base);
  const lightnessTargets = [96, 90, 80, 68, 56, 46, 36, 26, 16];
  const steps = [50, 100, 200, 300, 400, 500, 600, 700, 800];
  return steps.map((step, i) => ({
    step,
    hex: hslToHex({
      h: hsl.h,
      s: clamp(hsl.s + (i < 4 ? -6 : i > 5 ? 4 : 0), 4, 96),
      l: lightnessTargets[i],
    }),
  }));
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function getRandomHex(): string {
  return rgbToHex({
    r: randomInt(16, 245),
    g: randomInt(16, 245),
    b: randomInt(16, 245),
  });
}

export function getRichDarkHex(): string {
  const h = randomInt(0, 359);
  const s = randomInt(18, 62);
  const l = randomInt(9, 24);
  return hslToHex({ h, s, l });
}

export function generateHarmonyHexes(count: number, rule: HarmonyRule, seedHue?: number): string[] {
  const baseH = seedHue ?? randomInt(0, 359);
  const baseS = randomInt(64, 86);

  const result: string[] = [];

  for (let i = 0; i < count; i++) {
    const ratio = count === 1 ? 0.5 : i / (count - 1);

    if (rule === 'analogous') {
      const h = (baseH - 42 + ratio * 84 + 360) % 360;
      const s = clamp(baseS + Math.sin(ratio * Math.PI) * 10 - 4, 48, 92);
      const l = clamp(24 + ratio * 54, 20, 82);
      result.push(hslToHex({ h, s, l }));
    } else if (rule === 'complementary') {
      const half = Math.ceil(count / 2);
      const isSecond = i >= half;
      const localIdx = isSecond ? i - half : i;
      const localCount = isSecond ? Math.max(1, count - half) : Math.max(1, half);
      const t = localCount === 1 ? 0.5 : localIdx / (localCount - 1);
      const h = isSecond ? (baseH + 180) % 360 : baseH;
      const s = clamp(baseS - 4 + t * 14, 52, 92);
      const l = clamp(24 + t * 52, 22, 82);
      result.push(hslToHex({ h, s, l }));
    } else if (rule === 'triadic') {
      const anchors = [baseH, (baseH + 120) % 360, (baseH + 240) % 360];
      const h = anchors[i % 3];
      const tier = Math.floor(i / 3);
      const l = clamp(36 + ((i * 15) % 40) - tier * 6, 24, 80);
      const s = clamp(baseS - tier * 8, 54, 90);
      result.push(hslToHex({ h, s, l }));
    } else if (rule === 'split-complementary') {
      const anchors = [baseH, (baseH + 150) % 360, (baseH + 210) % 360];
      const h = anchors[i % 3];
      const l = clamp(24 + ratio * 56, 22, 82);
      const s = clamp(baseS - 4 + (i % 2) * 12, 50, 90);
      result.push(hslToHex({ h, s, l }));
    } else if (rule === 'tetradic') {
      const anchors = [baseH, (baseH + 90) % 360, (baseH + 180) % 360, (baseH + 270) % 360];
      const h = anchors[i % 4];
      const l = clamp(28 + ratio * 50, 24, 80);
      const s = clamp(baseS - 6 + (i % 3) * 10, 50, 90);
      result.push(hslToHex({ h, s, l }));
    } else if (rule === 'monochromatic') {
      const l = clamp(16 + ratio * 72, 14, 90);
      const s = clamp(baseS - Math.abs(ratio - 0.5) * 18, 34, 90);
      result.push(hslToHex({ h: baseH, s, l }));
    } else if (rule === 'pastel') {
      const h = (baseH + i * Math.round(360 / Math.max(count, 4)) * 0.72) % 360;
      const s = randomInt(54, 78);
      const l = randomInt(76, 88);
      result.push(hslToHex({ h, s, l }));
    } else {
      // curated rich studio harmony: deep anchor + vivid hero + complementary warm/cool accents + luminous light
      if (i === 0) {
        result.push(hslToHex({ h: baseH, s: randomInt(44, 68), l: randomInt(14, 22) }));
      } else if (i === count - 1) {
        result.push(hslToHex({ h: (baseH + 24) % 360, s: randomInt(32, 52), l: randomInt(86, 93) }));
      } else {
        const offsets = [0, 32, 165, 205, 290, 55, 130, 240, 320, 85];
        const offset = offsets[(i - 1) % offsets.length];
        result.push(
          hslToHex({
            h: (baseH + offset) % 360,
            s: randomInt(64, 86),
            l: clamp(44 + ((i % 3) - 1) * 11, 36, 68),
          }),
        );
      }
    }
  }

  return result;
}

let uidCounter = 1;
const makeId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${uidCounter++}`;

export function generatePaletteItems(options: {
  mode: GeneratorMode;
  count: number;
  harmonyRule: HarmonyRule;
  gradientType: GradientKind;
  gradientStops: number;
  gradientAngle: number;
  existing?: PaletteItem[];
}): PaletteItem[] {
  const { mode, count, harmonyRule, gradientType, gradientStops, gradientAngle, existing = [] } = options;
  const targetCount = clamp(count, 3, 12);

  if (mode === 'gradient' || mode === 'dark-gradient') {
    const isDark = mode === 'dark-gradient';
    const stopsCount = clamp(gradientStops, 2, 6);
    const items: GradientItem[] = [];

    for (let i = 0; i < targetCount; i++) {
      const prev = existing[i];
      if (prev && prev.kind === 'gradient' && prev.locked) {
        items.push(prev);
        continue;
      }

      const seedHue = randomInt(0, 359);
      const stops: string[] = [];
      for (let s = 0; s < stopsCount; s++) {
        const hueStep = (seedHue + s * randomInt(28, 68)) % 360;
        if (isDark) {
          stops.push(
            hslToHex({
              h: hueStep,
              s: randomInt(28, 68),
              l: randomInt(10 + s * 3, 22 + s * 4),
            }),
          );
        } else {
          stops.push(
            hslToHex({
              h: hueStep,
              s: randomInt(58, 86),
              l: randomInt(44, 68),
            }),
          );
        }
      }

      items.push({
        id: prev?.id ?? makeId('grad'),
        kind: 'gradient',
        gradientType,
        angle: gradientAngle,
        stops,
        locked: false,
      });
    }
    return items;
  }

  // Solid swatch modes
  const generatedHexes =
    mode === 'harmony'
      ? generateHarmonyHexes(targetCount, harmonyRule)
      : mode === 'dark'
        ? Array.from({ length: targetCount }, () => getRichDarkHex())
        : Array.from({ length: targetCount }, () => getRandomHex());

  const items: SwatchItem[] = [];
  for (let i = 0; i < targetCount; i++) {
    const prev = existing[i];
    if (prev && prev.kind === 'solid' && prev.locked) {
      items.push(prev);
    } else {
      items.push({
        id: prev?.id ?? makeId('swatch'),
        kind: 'solid',
        hex: generatedHexes[i],
        locked: false,
      });
    }
  }
  return items;
}

// Curated color dictionary for human-readable names
const NAMED_COLORS: ReadonlyArray<[string, string]> = [
  ['Obsidian', '#111318'],
  ['Charcoal Ink', '#23272F'],
  ['Graphite', '#3D4450'],
  ['Slate Gray', '#64748B'],
  ['Silver Mist', '#CBD5E1'],
  ['Alabaster', '#F4F5F7'],
  ['Warm Linen', '#EDE6DC'],
  ['Sandstone', '#D6C7B2'],
  ['Taupe', '#9E8F7E'],
  ['Espresso', '#3E2723'],
  ['Umber', '#6D4C41'],
  ['Terracotta', '#C85A3A'],
  ['Burnt Sienna', '#B84A27'],
  ['Rust', '#9E3818'],
  ['Vermilion', '#E5482E'],
  ['Crimson', '#DC2626'],
  ['Garnet', '#881337'],
  ['Burgundy', '#641220'],
  ['Coral', '#F26B5B'],
  ['Apricot', '#F6A47B'],
  ['Peach Blush', '#FCD5CE'],
  ['Rosewood', '#A64D62'],
  ['Dusty Rose', '#C98996'],
  ['Blush Pink', '#F5B8C8'],
  ['Magenta', '#C0267D'],
  ['Berry Plum', '#7A1F5C'],
  ['Mulberry', '#5B1A49'],
  ['Amber', '#D97706'],
  ['Ochre Gold', '#C68B2C'],
  ['Marigold', '#F59E0B'],
  ['Honey', '#EAB308'],
  ['Buttercream', '#FEF08A'],
  ['Chartreuse', '#A3C61F'],
  ['Olive Moss', '#6B7B32'],
  ['Deep Olive', '#3F4A1E'],
  ['Sage Mist', '#94B09A'],
  ['Celadon', '#B8D4C2'],
  ['Emerald', '#10B981'],
  ['Jade', '#1E8262'],
  ['Forest Pine', '#14532D'],
  ['Hunter Green', '#1A3A2A'],
  ['Mint Frost', '#A7F3D0'],
  ['Seafoam', '#5EEAD4'],
  ['Teal Depth', '#0F766E'],
  ['Deep Petrol', '#114B5F'],
  ['Cyan Glass', '#06B6D4'],
  ['Cerulean', '#0284C7'],
  ['Sky Mist', '#BAE6FD'],
  ['Glacier Blue', '#7DD3FC'],
  ['Cobalt Ink', '#2563EB'],
  ['Royal Blue', '#1D4ED8'],
  ['Prussian Blue', '#162F56'],
  ['Midnight Navy', '#0F1B33'],
  ['Steel Blue', '#4E6E8E'],
  ['Periwinkle', '#8B9CF4'],
  ['Indigo', '#4F46E5'],
  ['Deep Indigo', '#312E81'],
  ['Iris', '#6D5BD0'],
  ['Amethyst', '#8B5CF6'],
  ['Lavender Mist', '#DDD6FE'],
  ['Aubergine', '#3B1C4A'],
  ['Orchid', '#C084FC'],
];

const NAMED_RGB = NAMED_COLORS.map(([name, hex]) => ({
  name,
  rgb: hexToRgb(hex),
}));

export function getColorName(hex: string): string {
  const target = hexToRgb(hex);
  let closest = 'Custom Tone';
  let minDist = Infinity;

  for (const entry of NAMED_RGB) {
    const dr = target.r - entry.rgb.r;
    const dg = target.g - entry.rgb.g;
    const db = target.b - entry.rgb.b;
    // Redmean weighted perceptual distance
    const rMean = (target.r + entry.rgb.r) / 2;
    const dist = (2 + rMean / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rMean) / 256) * db * db;
    if (dist < minDist) {
      minDist = dist;
      closest = entry.name;
    }
  }
  return closest;
}

export function extractSolidHexes(items: PaletteItem[]): string[] {
  const hexes: string[] = [];
  for (const item of items) {
    if (item.kind === 'solid') {
      hexes.push(item.hex);
    } else {
      hexes.push(...item.stops);
    }
  }
  return Array.from(new Set(hexes));
}

export function buildExportCode(
  items: PaletteItem[],
  format: 'css' | 'tailwind' | 'scss' | 'json' | 'svg',
): string {
  if (format === 'css') {
    const lines = items.map((item, idx) =>
      item.kind === 'solid'
        ? `  --chroma-${idx + 1}: ${item.hex}; /* ${getColorName(item.hex)} */`
        : `  --chroma-gradient-${idx + 1}: ${buildGradientCss(item.gradientType, item.angle, item.stops)};`,
    );
    return `:root {\n${lines.join('\n')}\n}`;
  }

  if (format === 'tailwind') {
    const lines = items.map((item, idx) =>
      item.kind === 'solid'
        ? `  --color-chroma-${idx + 1}: ${item.hex};`
        : `  --background-image-chroma-${idx + 1}: ${buildGradientCss(item.gradientType, item.angle, item.stops)};`,
    );
    return `@theme {\n${lines.join('\n')}\n}`;
  }

  if (format === 'scss') {
    return items
      .map((item, idx) =>
        item.kind === 'solid'
          ? `$chroma-${idx + 1}: ${item.hex}; // ${getColorName(item.hex)}`
          : `$chroma-gradient-${idx + 1}: ${buildGradientCss(item.gradientType, item.angle, item.stops)};`,
      )
      .join('\n');
  }

  if (format === 'json') {
    const payload = items.map((item, idx) =>
      item.kind === 'solid'
        ? {
            token: `chroma-${idx + 1}`,
            name: getColorName(item.hex),
            hex: item.hex,
            rgb: formatColor(item.hex, 'rgb'),
            hsl: formatColor(item.hex, 'hsl'),
            oklch: formatColor(item.hex, 'oklch'),
          }
        : {
            token: `chroma-gradient-${idx + 1}`,
            type: item.gradientType,
            angle: item.angle,
            stops: item.stops,
            css: buildGradientCss(item.gradientType, item.angle, item.stops),
          },
    );
    return JSON.stringify(payload, null, 2);
  }

  // SVG palette strip
  const width = 1200;
  const height = 420;
  const colW = width / Math.max(items.length, 1);
  const defs: string[] = [];
  const rects: string[] = [];

  items.forEach((item, idx) => {
    const x = Math.round(idx * colW);
    const w = Math.ceil(colW);
    if (item.kind === 'solid') {
      const ink = getAdaptiveInk(item.hex);
      rects.push(
        `<rect x="${x}" y="0" width="${w}" height="${height}" fill="${item.hex}" />` +
          `<text x="${x + 20}" y="${height - 48}" fill="${ink}" font-family="monospace" font-size="18" font-weight="600">${item.hex}</text>` +
          `<text x="${x + 20}" y="${height - 24}" fill="${ink}" fill-opacity="0.78" font-family="sans-serif" font-size="13">${getColorName(item.hex)}</text>`,
      );
    } else {
      const gradId = `g${idx}`;
      const stopTags = item.stops
        .map(
          (stop, sIdx) =>
            `<stop offset="${Math.round((sIdx / Math.max(1, item.stops.length - 1)) * 100)}%" stop-color="${stop}" />`,
        )
        .join('');
      if (item.gradientType === 'radial') {
        defs.push(`<radialGradient id="${gradId}">${stopTags}</radialGradient>`);
      } else {
        defs.push(`<linearGradient id="${gradId}" x1="0%" y1="0%" x2="100%" y2="100%">${stopTags}</linearGradient>`);
      }
      const ink = getAdaptiveInk(item.stops[0]);
      rects.push(
        `<rect x="${x}" y="0" width="${w}" height="${height}" fill="url(#${gradId})" />` +
          `<text x="${x + 20}" y="${height - 26}" fill="${ink}" font-family="monospace" font-size="14">${item.stops.join(' → ')}</text>`,
      );
    }
  });

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">\n  <defs>${defs.join('')}</defs>\n  ${rects.join('\n  ')}\n</svg>`;
}

export function downloadPalettePng(items: PaletteItem[], title = 'chroma-palette'): void {
  const width = 1600;
  const height = 720;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const colW = width / Math.max(items.length, 1);

  items.forEach((item, idx) => {
    const x = idx * colW;
    if (item.kind === 'solid') {
      ctx.fillStyle = item.hex;
      ctx.fillRect(x, 0, colW + 1, height);

      const ink = getAdaptiveInk(item.hex);
      ctx.fillStyle = ink;
      ctx.font = '600 22px monospace';
      ctx.fillText(item.hex, x + 24, height - 64);
      ctx.globalAlpha = 0.78;
      ctx.font = '500 16px sans-serif';
      ctx.fillText(getColorName(item.hex), x + 24, height - 34);
      ctx.globalAlpha = 1;
    } else {
      const grad =
        item.gradientType === 'radial'
          ? ctx.createRadialGradient(x + colW / 2, height / 2, 10, x + colW / 2, height / 2, height * 0.6)
          : ctx.createLinearGradient(x, 0, x + colW, height);
      item.stops.forEach((stop, sIdx) => {
        grad.addColorStop(sIdx / Math.max(1, item.stops.length - 1), stop);
      });
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, colW + 1, height);

      const ink = getAdaptiveInk(item.stops[0]);
      ctx.fillStyle = ink;
      ctx.font = '600 16px monospace';
      ctx.fillText(item.stops.join('  '), x + 20, height - 38);
    }
  });

  const link = document.createElement('a');
  link.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
