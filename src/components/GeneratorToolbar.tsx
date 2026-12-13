import { useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  Eye,
  Minus,
  Moon,
  Plus,
  Redo2,
  RefreshCw,
  SlidersHorizontal,
  Sun,
  Undo2,
} from 'lucide-react';
import type {
  ColorFormat,
  GeneratorMode,
  GradientKind,
  HarmonyRule,
  VisionMode,
} from '../types/palette';

interface GeneratorToolbarProps {
  mode: GeneratorMode;
  onModeChange: (mode: GeneratorMode) => void;
  harmonyRule: HarmonyRule;
  onHarmonyRuleChange: (rule: HarmonyRule) => void;
  count: number;
  onCountChange: (count: number) => void;
  gradientType: GradientKind;
  onGradientTypeChange: (type: GradientKind) => void;
  gradientStops: number;
  onGradientStopsChange: (stops: number) => void;
  gradientAngle: number;
  onGradientAngleChange: (angle: number) => void;
  colorFormat: ColorFormat;
  onColorFormatChange: (fmt: ColorFormat) => void;
  visionMode: VisionMode;
  onVisionModeChange: (mode: VisionMode) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onGenerate: () => void;
  genPulse: number;
  onSavePalette: () => void;
  isDarkTheme: boolean;
  onToggleTheme: () => void;
}

const MODE_OPTIONS: ReadonlyArray<{ id: GeneratorMode; label: string }> = [
  { id: 'harmony', label: 'Harmony' },
  { id: 'rgb', label: 'Vibrant RGB' },
  { id: 'dark', label: 'Dark Colors' },
  { id: 'gradient', label: 'Gradients' },
  { id: 'dark-gradient', label: 'Dark Gradients' },
];

const HARMONY_RULES: ReadonlyArray<{ id: HarmonyRule; label: string }> = [
  { id: 'editorial', label: 'Editorial' },
  { id: 'analogous', label: 'Analogous' },
  { id: 'complementary', label: 'Complementary' },
  { id: 'triadic', label: 'Triadic' },
  { id: 'split-complementary', label: 'Split Comp.' },
  { id: 'tetradic', label: 'Tetradic' },
  { id: 'monochromatic', label: 'Monochrome' },
  { id: 'pastel', label: 'Pastel' },
];

const GRADIENT_KINDS: ReadonlyArray<{ id: GradientKind; label: string }> = [
  { id: 'linear', label: 'Linear' },
  { id: 'radial', label: 'Radial' },
  { id: 'conic', label: 'Conic' },
];

export function GeneratorToolbar({
  mode,
  onModeChange,
  harmonyRule,
  onHarmonyRuleChange,
  count,
  onCountChange,
  gradientType,
  onGradientTypeChange,
  gradientStops,
  onGradientStopsChange,
  gradientAngle,
  onGradientAngleChange,
  colorFormat,
  onColorFormatChange,
  visionMode,
  onVisionModeChange,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onGenerate,
  genPulse,
  onSavePalette,
  isDarkTheme,
  onToggleTheme,
}: GeneratorToolbarProps) {
  const [mobileOptionsOpen, setMobileOptionsOpen] = useState(false);
  const isGradientMode = mode === 'gradient' || mode === 'dark-gradient';

  return (
    <section
      aria-label="Palette generator controls"
      className="border-b border-slate-200/80 bg-white/85 backdrop-blur-md transition-colors duration-300 dark:border-slate-800/80 dark:bg-[#0D1526]/85"
    >
      <div className="mx-auto max-w-[1440px] px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Row 1: Mode Switcher + Primary Actions */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Mode Segmented Bar (smooth horizontal scroll on narrow mobile) */}
          <div
            role="tablist"
            aria-label="Color generation mode"
            className="no-scrollbar flex w-full items-center gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 lg:w-auto dark:bg-[#070D19]/90 dark:ring-1 dark:ring-slate-800"
          >
            {MODE_OPTIONS.map((option) => {
              const active = mode === option.id;
              return (
                <button
                  key={option.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => onModeChange(option.id)}
                  className={`min-h-[36px] flex-1 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-200 lg:min-h-0 lg:flex-none ${
                    active
                      ? 'bg-white text-sky-700 shadow-xs dark:bg-sky-600 dark:text-white'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>

          {/* Action Cluster: Crisp full-ergonomics row on mobile, compact cluster on desktop */}
          <div className="flex items-center justify-between gap-2 lg:justify-end">
            <div className="flex items-center gap-2">
              {/* Undo / Redo */}
              <div className="inline-flex items-center rounded-lg border border-neutral-200 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={onUndo}
                  disabled={!canUndo}
                  title="Undo (Ctrl+Z)"
                  aria-label="Undo palette change"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-l-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-35 md:h-9 md:w-9 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                >
                  <Undo2 className="h-4 w-4" />
                </button>
                <span className="h-4 w-px bg-neutral-200 dark:bg-neutral-800" />
                <button
                  type="button"
                  onClick={onRedo}
                  disabled={!canRedo}
                  title="Redo (Ctrl+Y)"
                  aria-label="Redo palette change"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-r-lg text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-35 md:h-9 md:w-9 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                >
                  <Redo2 className="h-4 w-4" />
                </button>
              </div>

              {/* Save Button */}
              <button
                type="button"
                onClick={onSavePalette}
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-neutral-200 px-3 text-xs font-medium text-neutral-700 whitespace-nowrap shrink-0 transition-colors hover:bg-neutral-100 hover:text-neutral-950 md:h-9 dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
              >
                <Bookmark className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Save</span>
              </button>

              {/* Desktop Theme Switch (mobile theme switch lives cleanly inside mobile menu modal) */}
              <button
                type="button"
                onClick={onToggleTheme}
                title={isDarkTheme ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label={isDarkTheme ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className="hidden h-9 w-9 items-center justify-center rounded-lg border border-neutral-200 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-950 md:inline-flex dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
              >
                {isDarkTheme ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-sky-600" />}
              </button>

              {/* Mobile Collapsible Options Toggle */}
              <button
                type="button"
                onClick={() => setMobileOptionsOpen((prev) => !prev)}
                aria-expanded={mobileOptionsOpen}
                className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-200 md:hidden ${
                  mobileOptionsOpen
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Options</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-200 ${
                    mobileOptionsOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>

            {/* Primary Generate CTA (Sleek Obsidian Black) */}
            <button
              type="button"
              onClick={onGenerate}
              className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-neutral-800 bg-neutral-950 px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0 shadow-sm shadow-black/25 transition-all duration-200 hover:bg-neutral-800 hover:border-neutral-600 active:scale-[0.97] sm:flex-none md:h-9 dark:border-slate-700/90 dark:bg-[#050811] dark:hover:bg-black dark:hover:border-slate-500"
            >
              <RefreshCw key={genPulse} className="animate-spin-once h-3.5 w-3.5" />
              <span>Generate</span>
              <kbd className="hidden rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white/85 lg:inline-block">
                Space
              </kbd>
            </button>
          </div>
        </div>

        {/* Row 2: Contextual Controls (always visible on md+, toggled cleanly on mobile) */}
        <div
          className={`${
            mobileOptionsOpen ? 'animate-menu-reveal mt-3 flex' : 'hidden md:mt-3 md:flex'
          } flex-col gap-3 border-t border-neutral-100 pt-3 md:flex-row md:flex-wrap md:items-center md:justify-between dark:border-neutral-800/80`}
        >
          {/* Left: Mode-specific controls */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            {/* Count Stepper */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                Swatches
              </span>
              <div className="inline-flex items-center rounded-lg border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900">
                <button
                  type="button"
                  onClick={() => onCountChange(Math.max(3, count - 1))}
                  disabled={count <= 3}
                  aria-label="Decrease number of swatches"
                  className="inline-flex h-8 w-8 items-center justify-center text-neutral-600 hover:text-neutral-950 disabled:opacity-35 md:h-7 md:w-7 dark:text-neutral-400 dark:hover:text-white"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-7 text-center font-mono text-xs font-medium tabular-nums text-neutral-900 dark:text-neutral-100">
                  {count}
                </span>
                <button
                  type="button"
                  onClick={() => onCountChange(Math.min(12, count + 1))}
                  disabled={count >= 12}
                  aria-label="Increase number of swatches"
                  className="inline-flex h-8 w-8 items-center justify-center text-neutral-600 hover:text-neutral-950 disabled:opacity-35 md:h-7 md:w-7 dark:text-neutral-400 dark:hover:text-white"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Harmony Rule Selector */}
            {mode === 'harmony' && (
              <div className="flex items-center gap-2">
                <label
                  htmlFor="harmony-rule"
                  className="text-xs font-medium text-neutral-500 dark:text-neutral-400"
                >
                  Rule
                </label>
                <select
                  id="harmony-rule"
                  value={harmonyRule}
                  onChange={(e) => onHarmonyRuleChange(e.target.value as HarmonyRule)}
                  className="h-8 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-900 focus:border-neutral-900 focus:outline-none md:h-7 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:focus:border-white"
                >
                  {HARMONY_RULES.map((rule) => (
                    <option key={rule.id} value={rule.id}>
                      {rule.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Gradient Controls */}
            {isGradientMode && (
              <>
                <div className="flex items-center gap-1 rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 dark:border-neutral-800 dark:bg-neutral-900">
                  {GRADIENT_KINDS.map((kind) => (
                    <button
                      key={kind.id}
                      type="button"
                      onClick={() => onGradientTypeChange(kind.id)}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        gradientType === kind.id
                          ? 'bg-white text-neutral-950 shadow-2xs dark:bg-neutral-800 dark:text-white'
                          : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100'
                      }`}
                    >
                      {kind.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                    Stops
                  </span>
                  <div className="inline-flex items-center rounded-lg border border-neutral-200 bg-neutral-50 dark:border-neutral-800 dark:bg-neutral-900">
                    <button
                      type="button"
                      onClick={() => onGradientStopsChange(Math.max(2, gradientStops - 1))}
                      disabled={gradientStops <= 2}
                      aria-label="Decrease gradient stops"
                      className="inline-flex h-8 w-8 items-center justify-center text-neutral-600 hover:text-neutral-950 disabled:opacity-35 md:h-7 md:w-7 dark:text-neutral-400 dark:hover:text-white"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center font-mono text-xs font-medium tabular-nums text-neutral-900 dark:text-neutral-100">
                      {gradientStops}
                    </span>
                    <button
                      type="button"
                      onClick={() => onGradientStopsChange(Math.min(6, gradientStops + 1))}
                      disabled={gradientStops >= 6}
                      aria-label="Increase gradient stops"
                      className="inline-flex h-8 w-8 items-center justify-center text-neutral-600 hover:text-neutral-950 disabled:opacity-35 md:h-7 md:w-7 dark:text-neutral-400 dark:hover:text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {gradientType !== 'radial' && (
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="gradient-angle"
                      className="text-xs font-medium text-neutral-500 dark:text-neutral-400"
                    >
                      Angle
                    </label>
                    <input
                      id="gradient-angle"
                      type="range"
                      min={0}
                      max={360}
                      step={5}
                      value={gradientAngle}
                      onChange={(e) => onGradientAngleChange(Number(e.target.value))}
                      className="h-1.5 w-24 cursor-pointer accent-sky-600 dark:accent-sky-400"
                    />
                    <span className="w-9 font-mono text-xs tabular-nums text-neutral-700 dark:text-neutral-300">
                      {gradientAngle}°
                    </span>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Right: Output Format & Colorblindness Simulator */}
          <div className="flex flex-wrap items-center gap-4 border-t border-neutral-100 pt-3 md:border-t-0 md:pt-0 dark:border-neutral-800/80">
            <div className="flex items-center gap-2">
              <label
                htmlFor="color-format"
                className="text-xs font-medium text-neutral-500 dark:text-neutral-400"
              >
                Format
              </label>
              <select
                id="color-format"
                value={colorFormat}
                onChange={(e) => onColorFormatChange(e.target.value as ColorFormat)}
                className="h-8 rounded-lg border border-neutral-200 bg-white px-2.5 font-mono text-xs font-medium text-neutral-900 focus:border-neutral-900 focus:outline-none md:h-7 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:focus:border-white"
              >
                <option value="hex">HEX</option>
                <option value="rgb">RGB</option>
                <option value="hsl">HSL</option>
                <option value="oklch">OKLCH</option>
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <Eye className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
              <label htmlFor="vision-mode" className="sr-only">
                Color vision simulation
              </label>
              <select
                id="vision-mode"
                value={visionMode}
                onChange={(e) => onVisionModeChange(e.target.value as VisionMode)}
                className="h-8 rounded-lg border border-neutral-200 bg-white px-2.5 text-xs font-medium text-neutral-900 focus:border-neutral-900 focus:outline-none md:h-7 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100 dark:focus:border-white"
              >
                <option value="normal">Normal Vision</option>
                <option value="protanopia">Protanopia</option>
                <option value="deuteranopia">Deuteranopia</option>
                <option value="tritanopia">Tritanopia</option>
                <option value="achromatopsia">Achromatopsia</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
