import { useMemo, useState } from 'react';
import { ArrowUpRight, Copy, Search, Trash2 } from 'lucide-react';
import { buildExportCode, buildGradientCss } from '../lib/colorEngine';
import type { PaletteItem, SavedPalette } from '../types/palette';

interface SavedPalettesViewProps {
  savedPalettes: SavedPalette[];
  onLoadPalette: (items: PaletteItem[], mode: SavedPalette['mode']) => void;
  onDeletePalette: (id: string) => void;
  onCopy: (text: string, label?: string) => void;
  onGoToGenerator: () => void;
}

const CURATED_PRESETS: ReadonlyArray<{
  id: string;
  name: string;
  category: string;
  hexes: string[];
}> = [
  {
    id: 'preset-nordic',
    name: 'Nordic Editorial',
    category: 'Minimalist UI',
    hexes: ['#111827', '#334155', '#64748B', '#CBD5E1', '#F8FAFC'],
  },
  {
    id: 'preset-kyoto',
    name: 'Kyoto Cedar & Ink',
    category: 'Editorial Print',
    hexes: ['#1C1917', '#57534E', '#B45309', '#D97706', '#F5EFE6'],
  },
  {
    id: 'preset-coastal',
    name: 'Coastal Mineral',
    category: 'SaaS & Product',
    hexes: ['#0F2942', '#1D5B79', '#468B97', '#9AC5C8', '#EFF6F7'],
  },
  {
    id: 'preset-botanical',
    name: 'Botanical Studio',
    category: 'Organic Modern',
    hexes: ['#1A2E22', '#2E5339', '#6B8F71', '#C8D5B9', '#F4F6F0'],
  },
  {
    id: 'preset-bauhaus',
    name: 'Bauhaus Primary',
    category: 'Bold Brand',
    hexes: ['#121212', '#D9381E', '#E6A817', '#1E4D8C', '#F2EFE9'],
  },
  {
    id: 'preset-midnight',
    name: 'Obsidian Cobalt',
    category: 'Dark Interface',
    hexes: ['#0B0F19', '#151E32', '#2563EB', '#60A5FA', '#E2E8F0'],
  },
];

export function SavedPalettesView({
  savedPalettes,
  onLoadPalette,
  onDeletePalette,
  onCopy,
  onGoToGenerator,
}: SavedPalettesViewProps) {
  const [query, setQuery] = useState('');

  const filteredSaved = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return savedPalettes;
    return savedPalettes.filter((p) => {
      if (p.name.toLowerCase().includes(q)) return true;
      return p.items.some((item) =>
        item.kind === 'solid'
          ? item.hex.toLowerCase().includes(q)
          : item.stops.some((s) => s.toLowerCase().includes(q)),
      );
    });
  }, [savedPalettes, query]);

  const loadPreset = (preset: (typeof CURATED_PRESETS)[number]) => {
    const items: PaletteItem[] = preset.hexes.map((hex, i) => ({
      id: `${preset.id}-${i}-${Date.now()}`,
      kind: 'solid',
      hex,
      locked: false,
    }));
    onLoadPalette(items, 'harmony');
  };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header + Search */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/80 pb-6 dark:border-slate-800/80">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
            Saved Library
          </h1>
          <p className="prose-justify mt-1.5 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            Palettes saved locally in your browser, alongside curated studio presets ready to load.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by name or hex..."
            aria-label="Filter saved palettes"
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pr-3 pl-9 text-xs text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:outline-none dark:border-slate-800 dark:bg-[#0E1729] dark:text-white dark:focus:border-sky-400"
          />
        </div>
      </div>

      {/* Saved User Palettes */}
      <section className="mt-7">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-slate-950 dark:text-white">
            Your Palettes
          </h2>
          <span className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
            {filteredSaved.length} saved
          </span>
        </div>

        {savedPalettes.length === 0 ? (
          <div className="mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center dark:border-slate-700/80 dark:bg-[#0E1729]">
            <p className="font-display text-base font-semibold text-slate-900 dark:text-white">
              No saved palettes yet
            </p>
            <p className="prose-justify mt-1.5 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Generate a color scheme or gradient set in the studio and click Save to keep it here for quick export and reuse.
            </p>
            <button
              type="button"
              onClick={onGoToGenerator}
              className="mt-5 inline-flex h-9 items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-950 px-4 text-xs font-semibold text-white shadow-sm shadow-black/25 transition-all duration-200 hover:bg-neutral-800 active:scale-[0.97] dark:border-slate-700/90 dark:bg-[#050811] dark:hover:bg-black dark:hover:border-slate-500"
            >
              Open Generator
            </button>
          </div>
        ) : filteredSaved.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            No saved palettes match &ldquo;{query}&rdquo;.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSaved.map((palette, idx) => (
              <article
                key={palette.id}
                style={{ animationDelay: `${idx * 35}ms` }}
                className="animate-swatch-enter flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-[#0E1729]"
              >
                <div className="flex h-28 w-full overflow-hidden">
                  {palette.items.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        background:
                          item.kind === 'solid'
                            ? item.hex
                            : buildGradientCss(item.gradientType, item.angle, item.stops),
                      }}
                      className="flex-1"
                    />
                  ))}
                </div>

                <div className="flex items-center justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-neutral-950 dark:text-white">
                      {palette.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                      <span className="tabular-nums">{palette.items.length} swatches</span>
                      <span aria-hidden="true"> · </span>
                      <span className="capitalize">{palette.mode.replace('-', ' ')}</span>
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onLoadPalette(palette.items, palette.mode)}
                      title="Load in generator"
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-neutral-200 px-2.5 text-xs font-medium text-neutral-700 hover:bg-neutral-50 hover:text-neutral-950 dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
                    >
                      <span>Load</span>
                      <ArrowUpRight className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onCopy(buildExportCode(palette.items, 'css'), `${palette.name} CSS`)
                      }
                      title="Copy CSS variables"
                      aria-label={`Copy CSS for ${palette.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeletePalette(palette.id)}
                      title="Delete palette"
                      aria-label={`Delete ${palette.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-neutral-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Curated Studio Presets */}
      <section className="mt-12">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-neutral-950 dark:text-white">
            Curated Studio Presets
          </h2>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            Click any preset to load into the studio
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CURATED_PRESETS.map((preset, idx) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => loadPreset(preset)}
              style={{ animationDelay: `${idx * 35}ms` }}
              className="animate-swatch-enter group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-lg active:scale-[0.99] dark:border-slate-800 dark:bg-[#0E1729]"
            >
              <div className="flex h-24 w-full overflow-hidden">
                {preset.hexes.map((hex) => (
                  <div key={hex} style={{ backgroundColor: hex }} className="flex-1" />
                ))}
              </div>
              <div className="flex w-full items-center justify-between p-4">
                <div>
                  <p className="text-sm font-semibold text-neutral-950 dark:text-white">
                    {preset.name}
                  </p>
                  <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                    {preset.category} · <span className="font-mono tabular-nums">{preset.hexes.length} colors</span>
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-neutral-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-neutral-950 dark:group-hover:text-white" />
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
