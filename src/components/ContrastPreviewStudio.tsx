import { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Shuffle, X } from 'lucide-react';
import {
  getAdaptiveInk,
  getColorName,
  getContrastRatio,
  getWcagAssessment,
} from '../lib/colorEngine';

interface ContrastPreviewStudioProps {
  paletteHexes: string[];
  onCopy: (text: string, label?: string) => void;
}

export function ContrastPreviewStudio({ paletteHexes, onCopy }: ContrastPreviewStudioProps) {
  const safeHexes = useMemo(
    () => (paletteHexes.length >= 2 ? paletteHexes : ['#111318', '#F8F9FA', '#2563EB', '#10B981', '#F59E0B']),
    [paletteHexes],
  );

  const [fg, setFg] = useState(safeHexes[0]);
  const [bg, setBg] = useState(safeHexes[safeHexes.length - 1]);
  const [roleOffset, setRoleOffset] = useState(0);

  const ratio = getContrastRatio(fg, bg);
  const wcag = getWcagAssessment(ratio);

  const pickRole = (idx: number) => safeHexes[(idx + roleOffset) % safeHexes.length];
  const primary = pickRole(0);
  const accent = pickRole(1);
  const surfaceTint = pickRole(2);
  const secondary = pickRole(3);

  const primaryInk = getAdaptiveInk(primary);
  const accentInk = getAdaptiveInk(accent);

  const checks = [
    { label: 'AA Normal Text', threshold: '4.5 : 1', pass: wcag.aaNormal },
    { label: 'AA Large Text & UI', threshold: '3.0 : 1', pass: wcag.aaLarge },
    { label: 'AAA Normal Text', threshold: '7.0 : 1', pass: wcag.aaaNormal },
    { label: 'AAA Large Text', threshold: '4.5 : 1', pass: wcag.aaaLarge },
  ];

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="border-b border-slate-200/80 pb-6 dark:border-slate-800/80">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
          Contrast &amp; Live UI Preview
        </h1>
        <p className="prose-justify mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Verify WCAG 2.1 text legibility across any two colors and preview how your active palette holds up inside real interface components.
        </p>
      </div>

      {/* Section 1: WCAG Contrast Checker */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-200/90 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#0E1729]">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
                WCAG Contrast Pair
              </h2>
              <button
                type="button"
                onClick={() => {
                  setFg(bg);
                  setBg(fg);
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-neutral-200 px-2.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-800"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                Swap
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4">
              {/* Foreground */}
              <div>
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  Foreground (Text)
                </span>
                <div className="mt-2 flex items-center gap-2.5">
                  <label
                    className="h-10 w-10 shrink-0 cursor-pointer rounded-lg border border-black/15 dark:border-white/15"
                    style={{ backgroundColor: fg }}
                  >
                    <input
                      type="color"
                      value={fg}
                      onChange={(e) => setFg(e.target.value.toUpperCase())}
                      className="sr-only"
                      aria-label="Foreground color"
                    />
                  </label>
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onCopy(fg)}
                      className="block font-mono text-sm font-semibold text-neutral-950 hover:underline dark:text-white"
                    >
                      {fg}
                    </button>
                    <span className="block truncate text-xs text-neutral-500 dark:text-neutral-400">
                      {getColorName(fg)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Background */}
              <div>
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  Background
                </span>
                <div className="mt-2 flex items-center gap-2.5">
                  <label
                    className="h-10 w-10 shrink-0 cursor-pointer rounded-lg border border-black/15 dark:border-white/15"
                    style={{ backgroundColor: bg }}
                  >
                    <input
                      type="color"
                      value={bg}
                      onChange={(e) => setBg(e.target.value.toUpperCase())}
                      className="sr-only"
                      aria-label="Background color"
                    />
                  </label>
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onCopy(bg)}
                      className="block font-mono text-sm font-semibold text-neutral-950 hover:underline dark:text-white"
                    >
                      {bg}
                    </button>
                    <span className="block truncate text-xs text-neutral-500 dark:text-neutral-400">
                      {getColorName(bg)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Palette Swatch Assignment */}
            <div className="mt-5 border-t border-neutral-100 pt-4 dark:border-neutral-800/80">
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Click a palette swatch for text, Shift-click for background
              </p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {safeHexes.slice(0, 10).map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={(e) => (e.shiftKey ? setBg(hex) : setFg(hex))}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      setBg(hex);
                    }}
                    title={`Click: Text (${hex}) · Shift-click: Background`}
                    style={{ backgroundColor: hex }}
                    className="h-8 w-8 rounded-lg border border-black/15 transition-transform hover:scale-105 dark:border-white/15"
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Contrast Ratio Metric + Pass/Fail Table */}
          <div className="border-t border-neutral-100 pt-5 dark:border-neutral-800/80">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                Contrast Ratio
              </span>
              <span className="font-mono text-3xl font-semibold tracking-tight tabular-nums text-neutral-950 dark:text-white">
                {ratio.toFixed(2)} : 1
              </span>
            </div>

            <div className="mt-4 divide-y divide-neutral-100 dark:divide-neutral-800/80">
              {checks.map((item) => (
                <div key={item.label} className="flex items-center justify-between py-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-neutral-800 dark:text-neutral-200">
                      {item.label}
                    </span>
                    <span className="font-mono text-[11px] tabular-nums text-neutral-400">
                      {item.threshold}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      item.pass
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-rose-700 dark:text-rose-400'
                    }`}
                  >
                    {item.pass ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
                    {item.pass ? 'Pass' : 'Fail'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Live Specimen Sample */}
        <div
          style={{ backgroundColor: bg, color: fg }}
          className="flex flex-col justify-between rounded-2xl border border-black/10 p-8 transition-colors duration-250 lg:col-span-7 dark:border-white/10"
        >
          <div>
            <p className="font-mono text-xs font-medium opacity-75">
              Typography Specimen · {wcag.summary} ({ratio.toFixed(2)}:1)
            </p>
            <h3 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              Clear contrast turns a nice palette into a readable product.
            </h3>
            <p className="prose-justify mt-4 max-w-xl text-base leading-relaxed opacity-90">
              Body copy at 16px requires at least a 4.5:1 luminance ratio under WCAG AA guidelines. Large headlines above 24px or bold 18.66px text pass at 3.0:1. Test your surface and ink pairings before committing them to design tokens.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-current/15 pt-5">
            <div className="text-xs opacity-80">
              <span className="font-mono font-medium">{fg}</span> on{' '}
              <span className="font-mono font-medium">{bg}</span>
            </div>
            <div className="flex items-center gap-3">
              <span
                style={{ backgroundColor: fg, color: bg }}
                className="rounded-lg px-4 py-2 text-xs font-semibold"
              >
                Primary Action
              </span>
              <span className="rounded-lg border border-current/30 px-4 py-2 text-xs font-semibold">
                Secondary Action
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Real-World Interface Preview using Active Palette */}
      <section className="mt-10 rounded-2xl border border-slate-200/90 bg-white p-6 dark:border-slate-800 dark:bg-[#0E1729]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-100 pb-5 dark:border-neutral-800/80">
          <div>
            <h2 className="font-display text-lg font-semibold text-neutral-950 dark:text-white">
              Live Interface Preview
            </h2>
            <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
              See your active palette applied across hero, buttons, chart bars, and editorial cards.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setRoleOffset((prev) => prev + 1)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-neutral-200 px-3.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
          >
            <Shuffle className="h-3.5 w-3.5" />
            <span>Cycle Color Roles</span>
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Mock Hero Card */}
          <div
            style={{ backgroundColor: primary, color: primaryInk }}
            className="flex flex-col justify-between rounded-xl p-7 transition-colors duration-250 lg:col-span-7"
          >
            <div>
              <p className="text-xs font-medium opacity-75">
                Editorial Showcase · Spring Collection
              </p>
              <h3 className="mt-3 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                Designed with deliberate color balance and visual rhythm.
              </h3>
              <p className="prose-justify mt-3 max-w-lg text-sm leading-relaxed opacity-85">
                Preview how your primary surface, accent action, and supporting tones work together at production scale.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onCopy(accent, 'Accent HEX')}
                style={{ backgroundColor: accent, color: accentInk }}
                className="rounded-lg px-4 py-2.5 text-xs font-semibold transition-opacity hover:opacity-90"
              >
                Copy Accent ({accent})
              </button>
              <button
                type="button"
                onClick={() => onCopy(primary, 'Primary HEX')}
                className="rounded-lg border border-current/30 px-4 py-2.5 text-xs font-semibold transition-opacity hover:opacity-80"
              >
                Copy Surface ({primary})
              </button>
            </div>
          </div>

          {/* Mock Data & Token Panel */}
          <div className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-neutral-50 p-6 lg:col-span-5 dark:border-neutral-800 dark:bg-neutral-900/60">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  Color Distribution Preview
                </span>
                <span className="font-mono text-xs tabular-nums text-neutral-500">
                  {safeHexes.length} tokens
                </span>
              </div>

              {/* Clean mini bar visualization using active palette */}
              <div className="mt-5 flex h-28 items-end gap-2.5">
                {safeHexes.slice(0, 6).map((hex, i) => {
                  const heights = [68, 92, 54, 84, 62, 76];
                  return (
                    <button
                      key={`${hex}-${i}`}
                      type="button"
                      onClick={() => onCopy(hex)}
                      title={`Copy ${hex}`}
                      className="group flex flex-1 flex-col items-center gap-1.5"
                    >
                      <div
                        style={{
                          height: `${heights[i % heights.length]}px`,
                          backgroundColor: hex,
                        }}
                        className="w-full rounded-t-md transition-all duration-200 group-hover:-translate-y-1.5"
                      />
                      <span className="font-mono text-[10px] tabular-nums text-neutral-500 dark:text-neutral-400">
                        {i + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Secondary & Tint Strip */}
            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-neutral-200 pt-4 dark:border-neutral-800">
              <div className="flex items-center gap-2.5">
                <span
                  style={{ backgroundColor: surfaceTint }}
                  className="h-8 w-8 shrink-0 rounded-lg border border-black/10 dark:border-white/10"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-neutral-900 dark:text-neutral-100">
                    Supporting Tone
                  </p>
                  <p className="font-mono text-[11px] text-neutral-500">{surfaceTint}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <span
                  style={{ backgroundColor: secondary }}
                  className="h-8 w-8 shrink-0 rounded-lg border border-black/10 dark:border-white/10"
                />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-neutral-900 dark:text-neutral-100">
                    Highlight Tone
                  </p>
                  <p className="font-mono text-[11px] text-neutral-500">{secondary}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
