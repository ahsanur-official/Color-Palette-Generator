import { useState } from 'react';
import { ArrowLeftRight, ArrowUpRight, Copy, Shuffle } from 'lucide-react';
import {
  buildGradientCss,
  formatColor,
  generateMixScale,
  getAdaptiveInk,
  getColorName,
  getRandomHex,
  mixColors,
  normalizeHex,
} from '../lib/colorEngine';
import type { ColorFormat, GradientKind, MixSpace } from '../types/palette';

interface MixBlendStudioProps {
  colorFormat: ColorFormat;
  paletteHexes: string[];
  onCopy: (text: string, label?: string) => void;
  onSendScaleToGenerator: (hexes: string[]) => void;
}

const SPACES: ReadonlyArray<{ id: MixSpace; label: string; hint: string }> = [
  { id: 'oklch', label: 'OKLCH', hint: 'Perceptually uniform, vivid midpoints' },
  { id: 'hsl', label: 'HSL', hint: 'Hue wheel interpolation' },
  { id: 'rgb', label: 'RGB', hint: 'Classic linear channel blend' },
];

const GRADIENT_TYPES: ReadonlyArray<{ id: GradientKind; label: string }> = [
  { id: 'linear', label: 'Linear' },
  { id: 'radial', label: 'Radial' },
  { id: 'conic', label: 'Conic' },
];

export function MixBlendStudio({
  colorFormat,
  paletteHexes,
  onCopy,
  onSendScaleToGenerator,
}: MixBlendStudioProps) {
  const [colorA, setColorA] = useState('#1E3A8A');
  const [colorB, setColorB] = useState('#F97316');
  const [ratio, setRatio] = useState(50);
  const [space, setSpace] = useState<MixSpace>('oklch');
  const [steps, setSteps] = useState(7);
  const [gradientType, setGradientType] = useState<GradientKind>('linear');
  const [angle, setAngle] = useState(120);
  const [smoothMidpoints, setSmoothMidpoints] = useState(true);

  const mixedHex = mixColors(colorA, colorB, ratio / 100, space);
  const mixedInk = getAdaptiveInk(mixedHex);
  const scale = generateMixScale(colorA, colorB, steps, space);

  const gradientStops = smoothMidpoints
    ? generateMixScale(colorA, colorB, 5, space)
    : [colorA, colorB];
  const gradientCss = buildGradientCss(gradientType, angle, gradientStops);
  const gradientInk = getAdaptiveInk(colorA);

  const handleSwap = () => {
    setColorA(colorB);
    setColorB(colorA);
  };

  const handleRandomPair = () => {
    setColorA(getRandomHex());
    setColorB(getRandomHex());
  };

  const handleHexInput = (val: string, setter: (v: string) => void) => {
    if (/^#?[0-9a-fA-F]{6}$/.test(val.trim())) {
      setter(normalizeHex(val));
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/80 pb-6 dark:border-slate-800/80">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
            Color Mixer &amp; Gradient Lab
          </h1>
          <p className="prose-justify mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Blend two colors across perceptual OKLCH, HSL, or RGB spaces, extract smooth multi-step scales, and craft clean CSS gradients.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSwap}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 dark:border-slate-700/80 dark:bg-[#0E1729] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            <span>Swap</span>
          </button>
          <button
            type="button"
            onClick={handleRandomPair}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 dark:border-slate-700/80 dark:bg-[#0E1729] dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Random Pair</span>
          </button>
        </div>
      </div>

      {/* Top 2-Column Interactive Mixer & Live Gradient */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Color Inputs + Ratio Blend */}
        <div className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-200/90 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#0E1729]">
          {/* Pickers */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {/* Color A */}
            <div>
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                Color 1
              </span>
              <div className="mt-2 flex items-center gap-3">
                <label
                  className="h-12 w-12 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-black/15 dark:border-white/15"
                  style={{ backgroundColor: colorA }}
                >
                  <input
                    type="color"
                    value={colorA}
                    onChange={(e) => setColorA(e.target.value.toUpperCase())}
                    className="sr-only"
                    aria-label="Pick Color 1"
                  />
                </label>
                <div className="min-w-0 flex-1">
                  <input
                    type="text"
                    defaultValue={colorA}
                    key={colorA}
                    onBlur={(e) => handleHexInput(e.target.value, setColorA)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleHexInput(e.currentTarget.value, setColorA);
                      }
                    }}
                    aria-label="Color 1 HEX value"
                    className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 font-mono text-sm font-medium text-neutral-900 uppercase focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-900 dark:text-white dark:focus:border-white"
                  />
                  <p className="mt-1 truncate text-xs text-neutral-500 dark:text-neutral-400">
                    {getColorName(colorA)}
                  </p>
                </div>
              </div>
            </div>

            {/* Color B */}
            <div>
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                Color 2
              </span>
              <div className="mt-2 flex items-center gap-3">
                <label
                  className="h-12 w-12 shrink-0 cursor-pointer overflow-hidden rounded-xl border border-black/15 dark:border-white/15"
                  style={{ backgroundColor: colorB }}
                >
                  <input
                    type="color"
                    value={colorB}
                    onChange={(e) => setColorB(e.target.value.toUpperCase())}
                    className="sr-only"
                    aria-label="Pick Color 2"
                  />
                </label>
                <div className="min-w-0 flex-1">
                  <input
                    type="text"
                    defaultValue={colorB}
                    key={colorB}
                    onBlur={(e) => handleHexInput(e.target.value, setColorB)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        handleHexInput(e.currentTarget.value, setColorB);
                      }
                    }}
                    aria-label="Color 2 HEX value"
                    className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 font-mono text-sm font-medium text-neutral-900 uppercase focus:border-neutral-900 focus:outline-none dark:border-neutral-800 dark:bg-neutral-900 dark:text-white dark:focus:border-white"
                  />
                  <p className="mt-1 truncate text-xs text-neutral-500 dark:text-neutral-400">
                    {getColorName(colorB)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Pick from Current Palette */}
          {paletteHexes.length >= 2 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-neutral-100 pt-4 dark:border-neutral-800/80">
              <span className="text-xs text-neutral-500 dark:text-neutral-400">
                Active palette:
              </span>
              {paletteHexes.slice(0, 8).map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => {
                    setColorA(colorB);
                    setColorB(hex);
                  }}
                  title={`Use ${hex}`}
                  style={{ backgroundColor: hex }}
                  className="h-6 w-6 rounded-md border border-black/15 transition-transform hover:scale-110 dark:border-white/15"
                />
              ))}
            </div>
          )}

          {/* Color Space Selector */}
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                Interpolation Space
              </span>
              <span className="text-xs text-neutral-400 dark:text-neutral-500">
                {SPACES.find((s) => s.id === space)?.hint}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1 rounded-lg bg-neutral-100 p-1 dark:bg-neutral-900">
              {SPACES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSpace(s.id)}
                  className={`rounded-md py-1.5 font-mono text-xs font-medium transition-all ${
                    space === s.id
                      ? 'bg-white text-neutral-950 shadow-2xs dark:bg-neutral-800 dark:text-white'
                      : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-neutral-100'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Blend Ratio Slider + Result Swatch */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="blend-ratio" className="font-medium text-neutral-600 dark:text-neutral-300">
                Mix Ratio
              </label>
              <span className="font-mono tabular-nums text-neutral-500 dark:text-neutral-400">
                {100 - ratio}% / {ratio}%
              </span>
            </div>
            <input
              id="blend-ratio"
              type="range"
              min={0}
              max={100}
              value={ratio}
              onChange={(e) => setRatio(Number(e.target.value))}
              className="mt-2 h-2 w-full cursor-pointer accent-sky-600 dark:accent-sky-400"
            />

            <button
              type="button"
              onClick={() => onCopy(formatColor(mixedHex, colorFormat))}
              style={{ backgroundColor: mixedHex, color: mixedInk }}
              className="mt-4 flex w-full items-center justify-between rounded-xl px-5 py-4 text-left transition-all duration-200 hover:scale-[1.01] active:scale-[0.99]"
            >
              <div>
                <p className="text-xs font-medium opacity-75">Blended Result · {getColorName(mixedHex)}</p>
                <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums">
                  {formatColor(mixedHex, colorFormat)}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium opacity-85">
                <Copy className="h-3.5 w-3.5" />
                Copy
              </span>
            </button>
          </div>
        </div>

        {/* Right: Live Mix Gradient Studio */}
        <div className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200/90 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#0E1729]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
              Mix Gradient
            </h2>
            <div className="flex items-center gap-1 rounded-lg bg-neutral-100 p-1 dark:bg-neutral-900">
              {GRADIENT_TYPES.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGradientType(g.id)}
                  className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${
                    gradientType === g.id
                      ? 'bg-white text-neutral-950 shadow-2xs dark:bg-neutral-800 dark:text-white'
                      : 'text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          {/* Live Gradient Canvas */}
          <div
            role="button"
            tabIndex={0}
            onClick={() => onCopy(`background: ${gradientCss};`, 'Gradient CSS')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onCopy(`background: ${gradientCss};`, 'Gradient CSS');
              }
            }}
            style={{ background: gradientCss }}
            className="group relative flex min-h-[220px] flex-1 cursor-pointer flex-col justify-between rounded-xl p-5 transition-transform duration-200 hover:scale-[1.005] active:scale-[0.995]"
          >
            <span
              style={{ color: gradientInk }}
              className="font-mono text-xs font-medium opacity-80"
            >
              {gradientType === 'radial' ? 'radial · center' : `${gradientType} · ${angle}°`}
            </span>
            <span
              style={{ color: gradientInk }}
              className="inline-flex items-center gap-1.5 self-end text-xs font-medium opacity-85 transition-opacity group-hover:opacity-100"
            >
              <Copy className="h-3.5 w-3.5" />
              Click to copy CSS
            </span>
          </div>

          {/* Gradient Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            {gradientType !== 'radial' ? (
              <div className="flex flex-1 items-center gap-3">
                <label
                  htmlFor="mix-angle"
                  className="text-xs font-medium text-neutral-500 dark:text-neutral-400"
                >
                  Angle
                </label>
                <input
                  id="mix-angle"
                  type="range"
                  min={0}
                  max={360}
                  step={5}
                  value={angle}
                  onChange={(e) => setAngle(Number(e.target.value))}
                  className="h-1.5 flex-1 cursor-pointer accent-sky-600 dark:accent-sky-400"
                />
                <span className="w-10 text-right font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                  {angle}°
                </span>
              </div>
            ) : (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Centered radial falloff
              </span>
            )}

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={smoothMidpoints}
                onChange={(e) => setSmoothMidpoints(e.target.checked)}
                className="h-4 w-4 rounded accent-sky-600 dark:accent-sky-400"
              />
              <span>Smooth {space.toUpperCase()} midpoints</span>
            </label>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3.5 py-2.5 dark:bg-[#070D19]/80">
            <code className="truncate font-mono text-xs text-slate-600 dark:text-slate-300">
              background: {gradientCss};
            </code>
            <button
              type="button"
              onClick={() => onCopy(`background: ${gradientCss};`, 'Gradient CSS')}
              className="shrink-0 text-xs font-semibold text-sky-600 hover:underline dark:text-sky-400"
            >
              Copy
            </button>
          </div>
        </div>
      </div>

      {/* Multi-Step Interpolated Color Ramp */}
      <section className="mt-8 rounded-2xl border border-slate-200/90 bg-white p-6 dark:border-slate-800 dark:bg-[#0E1729]">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-950 dark:text-white">
              Interpolated Scale
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {steps} stops in {space.toUpperCase()} space · Click any swatch to copy
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2.5">
              <label htmlFor="mix-steps" className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Steps
              </label>
              <input
                id="mix-steps"
                type="range"
                min={3}
                max={12}
                value={steps}
                onChange={(e) => setSteps(Number(e.target.value))}
                className="h-1.5 w-24 cursor-pointer accent-sky-600 dark:accent-sky-400"
              />
              <span className="w-5 font-mono text-xs font-medium tabular-nums text-slate-800 dark:text-slate-200">
                {steps}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onSendScaleToGenerator(scale)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-950 px-3.5 text-xs font-semibold text-white shadow-sm shadow-black/25 transition-all duration-200 hover:bg-neutral-800 active:scale-[0.97] dark:border-slate-700/90 dark:bg-[#050811] dark:hover:bg-black dark:hover:border-slate-500"
            >
              <span>Open in Generator</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 overflow-hidden rounded-xl border border-black/10 sm:grid-cols-4 md:flex dark:border-white/10">
          {scale.map((hex, i) => {
            const ink = getAdaptiveInk(hex);
            return (
              <button
                key={`${hex}-${i}`}
                type="button"
                onClick={() => onCopy(formatColor(hex, colorFormat))}
                style={{ backgroundColor: hex, color: ink }}
                className="group flex min-h-[116px] flex-1 flex-col justify-between p-3 text-left transition-all duration-200 active:scale-[0.98] md:hover:flex-[1.3]"
              >
                <span className="font-mono text-[11px] tabular-nums opacity-65">
                  {Math.round((i / (scale.length - 1)) * 100)}%
                </span>
                <div>
                  <span className="block font-mono text-xs font-semibold tabular-nums">
                    {hex}
                  </span>
                  <span className="block truncate text-[11px] opacity-75">
                    {getColorName(hex)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
