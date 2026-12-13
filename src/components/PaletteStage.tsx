import { useState } from 'react';
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Copy,
  Layers,
  Lock,
  Pipette,
  RotateCw,
  Unlock,
  X,
} from 'lucide-react';
import {
  buildGradientCss,
  formatColor,
  generateTintShadeScale,
  getAdaptiveInk,
  getColorName,
  getContrastRatio,
  getWcagAssessment,
  hexToRgb,
  rgbToHsl,
  simulateVision,
} from '../lib/colorEngine';
import type { ColorFormat, GradientItem, PaletteItem, SwatchItem, VisionMode } from '../types/palette';

interface PaletteStageProps {
  items: PaletteItem[];
  colorFormat: ColorFormat;
  visionMode: VisionMode;
  onCopy: (text: string, label?: string) => void;
  onToggleLock: (id: string) => void;
  onUpdateSolidHex: (id: string, hex: string) => void;
  onUpdateGradient: (id: string, patch: Partial<GradientItem>) => void;
  onMoveItem: (index: number, direction: -1 | 1) => void;
}

export function PaletteStage({
  items,
  colorFormat,
  visionMode,
  onCopy,
  onToggleLock,
  onUpdateSolidHex,
  onUpdateGradient,
  onMoveItem,
}: PaletteStageProps) {
  const [inspectingId, setInspectingId] = useState<string | null>(null);

  const isAllSolids = items.every((it) => it.kind === 'solid');

  if (!isAllSolids) {
    const gradientItems = items.filter((it): it is GradientItem => it.kind === 'gradient');
    return (
      <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
        {visionMode !== 'normal' && (
          <p className="mb-4 text-xs font-medium text-neutral-500 dark:text-neutral-400">
            Simulating <span className="capitalize text-neutral-900 dark:text-white">{visionMode}</span> vision — copied values preserve original source colors.
          </p>
        )}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {gradientItems.map((item, idx) => {
            const displayStops = item.stops.map((s) => simulateVision(s, visionMode));
            const displayCss = buildGradientCss(item.gradientType, item.angle, displayStops);
            const rawCss = buildGradientCss(item.gradientType, item.angle, item.stops);
            const primaryInk = getAdaptiveInk(displayStops[0]);
            const isLightInk = primaryInk === '#FFFFFF';

            return (
              <article
                key={item.id}
                style={{ animationDelay: `${idx * 35}ms` }}
                className="animate-swatch-enter group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-[#0E1729]"
              >
                {/* Live Gradient Preview Canvas */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => onCopy(rawCss, 'CSS gradient')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onCopy(rawCss, 'CSS gradient');
                    }
                  }}
                  style={{ background: displayCss }}
                  className="relative flex aspect-[16/10] cursor-pointer flex-col justify-between p-4 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-neutral-950"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      style={{ color: primaryInk }}
                      className="font-mono text-xs font-medium tracking-tight opacity-85"
                    >
                      {item.gradientType === 'radial'
                        ? 'radial · center'
                        : `${item.gradientType} · ${item.angle}°`}
                    </span>

                    <div
                      className="flex items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {item.gradientType !== 'radial' && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateGradient(item.id, { angle: (item.angle + 45) % 360 })
                          }
                          title="Rotate +45°"
                          aria-label="Rotate gradient 45 degrees"
                          style={{ color: primaryInk }}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg backdrop-blur-xs transition-colors ${
                            isLightInk ? 'bg-black/20 hover:bg-black/35' : 'bg-white/40 hover:bg-white/65'
                          }`}
                        >
                          <RotateCw className="h-3.5 w-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateGradient(item.id, { stops: [...item.stops].reverse() })
                        }
                        title="Reverse stops"
                        aria-label="Reverse gradient color stops"
                        style={{ color: primaryInk }}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg backdrop-blur-xs transition-colors ${
                          isLightInk ? 'bg-black/20 hover:bg-black/35' : 'bg-white/40 hover:bg-white/65'
                        }`}
                      >
                        <ArrowLeftRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleLock(item.id)}
                        title={item.locked ? 'Unlock gradient' : 'Lock gradient'}
                        aria-label={item.locked ? 'Unlock gradient' : 'Lock gradient'}
                        style={{ color: primaryInk }}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg backdrop-blur-xs transition-colors ${
                          item.locked
                            ? isLightInk
                              ? 'bg-black/45'
                              : 'bg-white/80'
                            : isLightInk
                              ? 'bg-black/20 hover:bg-black/35'
                              : 'bg-white/40 hover:bg-white/65'
                        }`}
                      >
                        {item.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-end justify-between">
                    <span
                      style={{ color: primaryInk }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      Click to copy CSS
                    </span>
                  </div>
                </div>

                {/* Stops & Code Footer */}
                <div className="flex flex-col gap-3 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {item.stops.map((stop, stopIdx) => (
                      <div key={stopIdx} className="inline-flex items-center gap-1.5">
                        <label
                          className="relative h-5 w-5 cursor-pointer overflow-hidden rounded-md border border-black/15 dark:border-white/20"
                          style={{ backgroundColor: simulateVision(stop, visionMode) }}
                          title={`Edit stop ${stopIdx + 1}`}
                        >
                          <input
                            type="color"
                            value={stop}
                            onChange={(e) => {
                              const nextStops = [...item.stops];
                              nextStops[stopIdx] = e.target.value.toUpperCase();
                              onUpdateGradient(item.id, { stops: nextStops });
                            }}
                            className="sr-only"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => onCopy(formatColor(stop, colorFormat))}
                          className="font-mono text-xs text-neutral-700 transition-colors hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white"
                        >
                          {stop}
                        </button>
                        {stopIdx < item.stops.length - 1 && (
                          <span className="text-xs text-neutral-300 dark:text-neutral-700">·</span>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between gap-2 border-t border-neutral-100 pt-2.5 dark:border-neutral-800/80">
                    <code className="truncate font-mono text-[11px] text-neutral-500 dark:text-neutral-400">
                      {rawCss}
                    </code>
                    <button
                      type="button"
                      onClick={() => onCopy(`background: ${rawCss};`, 'CSS rule')}
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-neutral-700 hover:text-neutral-950 dark:text-neutral-300 dark:hover:text-white"
                    >
                      <Copy className="h-3 w-3" />
                      CSS
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  // Solid Swatch Stage
  const solidItems = items as SwatchItem[];
  const useColumnStrip = solidItems.length <= 6;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      {visionMode !== 'normal' && (
        <p className="mb-3 text-xs font-medium text-neutral-500 dark:text-neutral-400">
          Simulating <span className="capitalize text-neutral-900 dark:text-white">{visionMode}</span> vision — copied codes preserve your true palette colors.
        </p>
      )}

      <div
        className={
          useColumnStrip
            ? 'grid grid-cols-1 overflow-hidden rounded-2xl border border-neutral-200/90 sm:grid-cols-2 lg:flex lg:min-h-[560px] dark:border-neutral-800'
            : 'grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6'
        }
      >
        {solidItems.map((swatch, index) => {
          const displayHex = simulateVision(swatch.hex, visionMode);
          const ink = getAdaptiveInk(displayHex);
          const isLightInk = ink === '#FFFFFF';
          const formatted = formatColor(swatch.hex, colorFormat);
          const colorName = getColorName(swatch.hex);
          const hsl = rgbToHsl(hexToRgb(swatch.hex));
          const contrastWhite = getContrastRatio(swatch.hex, '#FFFFFF');
          const contrastDark = getContrastRatio(swatch.hex, '#0F1117');
          const bestContrast = Math.max(contrastWhite, contrastDark);
          const bestLabel = contrastWhite >= contrastDark ? 'White' : 'Dark';
          const wcag = getWcagAssessment(bestContrast);
          const isInspecting = inspectingId === swatch.id;
          const tintScale = isInspecting ? generateTintShadeScale(swatch.hex) : [];

          return (
            <div
              key={swatch.id}
              style={{
                backgroundColor: displayHex,
                color: ink,
                animationDelay: `${index * 30}ms`,
              }}
              className={`animate-swatch-enter group relative flex flex-col justify-between transition-[background-color,color,flex-grow,transform] duration-300 ${
                useColumnStrip
                  ? 'min-h-[156px] p-4 sm:min-h-[210px] sm:p-5 lg:min-h-[560px] lg:flex-1 lg:hover:flex-[1.22]'
                  : 'min-h-[180px] overflow-hidden rounded-2xl border border-black/10 p-4 hover:-translate-y-0.5 sm:min-h-[230px] dark:border-white/10'
              }`}
            >
              {/* Shades & Tints Overlay Inspector */}
              {isInspecting ? (
                <div className="animate-shade-in absolute inset-0 z-10 flex flex-col">
                  <div className="flex items-center justify-between bg-neutral-950/85 px-3 py-2 text-white backdrop-blur-xs">
                    <span className="text-xs font-medium">Shades &amp; Tints</span>
                    <button
                      type="button"
                      onClick={() => setInspectingId(null)}
                      aria-label="Close shades inspector"
                      className="inline-flex h-6 w-6 items-center justify-center rounded hover:bg-white/15"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex flex-1 flex-col">
                    {tintScale.map((row) => {
                      const rowInk = getAdaptiveInk(row.hex);
                      return (
                        <button
                          key={row.step}
                          type="button"
                          onClick={() => {
                            onUpdateSolidHex(swatch.id, row.hex);
                            setInspectingId(null);
                          }}
                          style={{ backgroundColor: row.hex, color: rowInk }}
                          className="flex flex-1 items-center justify-between px-4 font-mono text-xs transition-opacity hover:opacity-90"
                        >
                          <span className="tabular-nums opacity-75">{row.step}</span>
                          <span className="font-medium">{row.hex}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <>
                  {/* Top Affordance Controls */}
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex items-center gap-1 opacity-100 transition-opacity duration-150 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100">
                      <button
                        type="button"
                        onClick={() => onMoveItem(index, -1)}
                        disabled={index === 0}
                        title="Move left"
                        aria-label="Move swatch left"
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors disabled:opacity-25 ${
                          isLightInk ? 'hover:bg-white/15' : 'hover:bg-black/10'
                        }`}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onMoveItem(index, 1)}
                        disabled={index === solidItems.length - 1}
                        title="Move right"
                        aria-label="Move swatch right"
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-colors disabled:opacity-25 ${
                          isLightInk ? 'hover:bg-white/15' : 'hover:bg-black/10'
                        }`}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setInspectingId(swatch.id)}
                        title="View shades & tints"
                        aria-label="Inspect shades and tints"
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg opacity-100 transition-all duration-150 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 ${
                          isLightInk ? 'hover:bg-white/15' : 'hover:bg-black/10'
                        }`}
                      >
                        <Layers className="h-4 w-4" />
                      </button>

                      <label
                        title="Fine-tune color"
                        aria-label="Pick custom color"
                        className={`inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg opacity-100 transition-all duration-150 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 ${
                          isLightInk ? 'hover:bg-white/15' : 'hover:bg-black/10'
                        }`}
                      >
                        <Pipette className="h-4 w-4" />
                        <input
                          type="color"
                          value={swatch.hex}
                          onChange={(e) => onUpdateSolidHex(swatch.id, e.target.value.toUpperCase())}
                          className="sr-only"
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => onToggleLock(swatch.id)}
                        title={swatch.locked ? 'Unlock swatch' : 'Lock swatch'}
                        aria-label={swatch.locked ? 'Unlock swatch' : 'Lock swatch'}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-lg transition-all duration-150 ${
                          swatch.locked
                            ? isLightInk
                              ? 'bg-white/20 opacity-100'
                              : 'bg-black/15 opacity-100'
                            : `opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 ${
                                isLightInk ? 'hover:bg-white/15' : 'hover:bg-black/10'
                              }`
                        }`}
                      >
                        {swatch.locked ? (
                          <Lock className="h-4 w-4" />
                        ) : (
                          <Unlock className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Bottom Value & Metadata Readout */}
                  <div className="mt-auto pt-8">
                    <button
                      type="button"
                      onClick={() => onCopy(formatted)}
                      className="group/copy flex max-w-full items-center gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2"
                      title="Click to copy color value"
                    >
                      <span
                        className={`truncate font-mono font-semibold tracking-tight tabular-nums ${
                          colorFormat === 'hex' ? 'text-lg sm:text-xl' : 'text-xs sm:text-sm'
                        }`}
                      >
                        {formatted}
                      </span>
                      <Copy className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity duration-150 group-hover/copy:opacity-90" />
                    </button>

                    <p className="mt-1 truncate text-sm font-medium opacity-90">{colorName}</p>

                    <p className="mt-2 flex flex-wrap items-center gap-x-1.5 font-mono text-[11px] tabular-nums opacity-70">
                      <span>L {hsl.l}%</span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {wcag.summary} {bestLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{bestContrast.toFixed(1)}:1</span>
                    </p>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
