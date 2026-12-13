import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { ContrastPreviewStudio } from './components/ContrastPreviewStudio';
import { ExportModal } from './components/ExportModal';
import { GeneratorToolbar } from './components/GeneratorToolbar';
import { MixBlendStudio } from './components/MixBlendStudio';
import { PaletteStage } from './components/PaletteStage';
import { SavedPalettesView } from './components/SavedPalettesView';
import { TopBar } from './components/TopBar';
import { TutorialView } from './components/TutorialView';
import { extractSolidHexes, generatePaletteItems, getColorName } from './lib/colorEngine';
import type {
  ColorFormat,
  GeneratorMode,
  GradientItem,
  GradientKind,
  HarmonyRule,
  PaletteItem,
  SavedPalette,
  VisionMode,
  WorkspaceTab,
} from './types/palette';

const SAVED_STORAGE_KEY = 'chroma-studio-saved-palettes-v1';
const THEME_STORAGE_KEY = 'chroma-studio-theme-v2';

function loadSavedPalettes(): SavedPalette[] {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getInitialDarkTheme(): boolean {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'dark') return true;
    if (stored === 'light') return false;
  } catch {
    // ignore
  }
  return false;
}

const INITIAL_FLAGSHIP_PALETTE: PaletteItem[] = [
  { id: 'init-1', kind: 'solid', hex: '#0F1E3D', locked: false },
  { id: 'init-2', kind: 'solid', hex: '#0284C7', locked: false },
  { id: 'init-3', kind: 'solid', hex: '#14B8A6', locked: false },
  { id: 'init-4', kind: 'solid', hex: '#F43F5E', locked: false },
  { id: 'init-5', kind: 'solid', hex: '#F59E0B', locked: false },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('generator');
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(getInitialDarkTheme);

  // Generator controls
  const [mode, setMode] = useState<GeneratorMode>('harmony');
  const [harmonyRule, setHarmonyRule] = useState<HarmonyRule>('editorial');
  const [count, setCount] = useState<number>(5);
  const [gradientType, setGradientType] = useState<GradientKind>('linear');
  const [gradientStops, setGradientStops] = useState<number>(3);
  const [gradientAngle, setGradientAngle] = useState<number>(135);
  const [colorFormat, setColorFormat] = useState<ColorFormat>('hex');
  const [visionMode, setVisionMode] = useState<VisionMode>('normal');

  // Palette state + history stack
  const [history, setHistory] = useState<PaletteItem[][]>(() => [INITIAL_FLAGSHIP_PALETTE]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  const items = history[historyIndex];

  // Saved palettes
  const [savedPalettes, setSavedPalettes] = useState<SavedPalette[]>(loadSavedPalettes);
  const [exportOpen, setExportOpen] = useState(false);
  const [genPulse, setGenPulse] = useState(0);

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2000);
  }, []);

  const handleCopy = useCallback(
    async (text: string, label?: string) => {
      try {
        await navigator.clipboard.writeText(text);
        showToast(label ? `Copied ${label}` : `Copied ${text}`);
      } catch {
        // Fallback clipboard copy for restricted iframe contexts
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        textarea.remove();
        showToast(label ? `Copied ${label}` : `Copied ${text}`);
      }
    },
    [showToast],
  );

  // Sync dark class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkTheme);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isDarkTheme ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDarkTheme]);

  // Persist saved palettes
  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedPalettes));
    } catch {
      // ignore
    }
  }, [savedPalettes]);

  const commitItems = useCallback(
    (nextItems: PaletteItem[]) => {
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIndex + 1);
        const updated = [...sliced, nextItems].slice(-30);
        setHistoryIndex(updated.length - 1);
        return updated;
      });
    },
    [historyIndex],
  );

  const regenerate = useCallback(
    (overrides?: {
      mode?: GeneratorMode;
      count?: number;
      harmonyRule?: HarmonyRule;
      gradientType?: GradientKind;
      gradientStops?: number;
      gradientAngle?: number;
      preserveLocked?: boolean;
    }) => {
      const nextMode = overrides?.mode ?? mode;
      const nextCount = overrides?.count ?? count;
      const nextHarmony = overrides?.harmonyRule ?? harmonyRule;
      const nextGradType = overrides?.gradientType ?? gradientType;
      const nextGradStops = overrides?.gradientStops ?? gradientStops;
      const nextGradAngle = overrides?.gradientAngle ?? gradientAngle;
      const preserve = overrides?.preserveLocked ?? true;

      const generated = generatePaletteItems({
        mode: nextMode,
        count: nextCount,
        harmonyRule: nextHarmony,
        gradientType: nextGradType,
        gradientStops: nextGradStops,
        gradientAngle: nextGradAngle,
        existing: preserve ? items : [],
      });
      setGenPulse((n) => n + 1);
      commitItems(generated);
    },
    [mode, count, harmonyRule, gradientType, gradientStops, gradientAngle, items, commitItems],
  );

  const handleModeChange = (nextMode: GeneratorMode) => {
    setMode(nextMode);
    const switchingKind =
      (mode === 'gradient' || mode === 'dark-gradient') !==
      (nextMode === 'gradient' || nextMode === 'dark-gradient');
    regenerate({ mode: nextMode, preserveLocked: !switchingKind });
  };

  const handleHarmonyRuleChange = (nextRule: HarmonyRule) => {
    setHarmonyRule(nextRule);
    regenerate({ harmonyRule: nextRule });
  };

  const handleCountChange = (nextCount: number) => {
    setCount(nextCount);
    regenerate({ count: nextCount });
  };

  const handleGradientTypeChange = (nextType: GradientKind) => {
    setGradientType(nextType);
    // Update existing gradients cleanly so users see immediate shape change
    const updated = items.map((item) =>
      item.kind === 'gradient' ? { ...item, gradientType: nextType } : item,
    );
    commitItems(updated);
  };

  const handleGradientStopsChange = (nextStops: number) => {
    setGradientStops(nextStops);
    regenerate({ gradientStops: nextStops, preserveLocked: true });
  };

  const handleGradientAngleChange = (nextAngle: number) => {
    setGradientAngle(nextAngle);
    const updated = items.map((item) =>
      item.kind === 'gradient' && !item.locked ? { ...item, angle: nextAngle } : item,
    );
    setHistory((prev) => {
      const copy = [...prev];
      copy[historyIndex] = updated;
      return copy;
    });
  };

  const handleToggleLock = (id: string) => {
    const updated = items.map((item) =>
      item.id === id ? { ...item, locked: !item.locked } : item,
    );
    setHistory((prev) => {
      const copy = [...prev];
      copy[historyIndex] = updated;
      return copy;
    });
  };

  const handleUpdateSolidHex = (id: string, hex: string) => {
    const updated = items.map((item) =>
      item.id === id && item.kind === 'solid' ? { ...item, hex } : item,
    );
    commitItems(updated);
  };

  const handleUpdateGradient = (id: string, patch: Partial<GradientItem>) => {
    const updated = items.map((item) =>
      item.id === id && item.kind === 'gradient' ? { ...item, ...patch } : item,
    );
    commitItems(updated);
  };

  const handleMoveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    commitItems(copy);
  };

  const handleUndo = useCallback(() => {
    setHistoryIndex((idx) => Math.max(0, idx - 1));
  }, []);

  const handleRedo = useCallback(() => {
    setHistoryIndex((idx) => Math.min(history.length - 1, idx + 1));
  }, [history.length]);

  const handleSavePalette = () => {
    const firstHex = items[0]?.kind === 'solid' ? items[0].hex : items[0]?.stops[0] ?? '#1E293B';
    const title = `${getColorName(firstHex)} ${
      mode === 'gradient' || mode === 'dark-gradient' ? 'Gradients' : 'Palette'
    }`;
    const entry: SavedPalette = {
      id: `saved-${Date.now()}`,
      name: title,
      mode,
      createdAt: new Date().toISOString(),
      items: items.map((item) => ({ ...item, locked: false })),
    };
    setSavedPalettes((prev) => [entry, ...prev]);
    showToast(`Saved "${title}" to library`);
  };

  const handleLoadPalette = (loadedItems: PaletteItem[], loadedMode: SavedPalette['mode']) => {
    setMode(loadedMode);
    setCount(loadedItems.length);
    commitItems(loadedItems);
    setActiveTab('generator');
    showToast('Loaded palette into studio');
  };

  const handleDeleteSaved = (id: string) => {
    setSavedPalettes((prev) => prev.filter((p) => p.id !== id));
    showToast('Removed from saved library');
  };

  const handleSendScaleToGenerator = (hexes: string[]) => {
    const solidItems: PaletteItem[] = hexes.map((hex, i) => ({
      id: `mix-scale-${Date.now()}-${i}`,
      kind: 'solid',
      hex,
      locked: false,
    }));
    setMode('harmony');
    setCount(solidItems.length);
    commitItems(solidItems);
    setActiveTab('generator');
    showToast('Loaded blended scale into generator');
  };

  // Global keyboard shortcuts: Space to generate, Ctrl/Cmd+Z to undo, Ctrl+Y / Shift+Z to redo
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const isFormField =
        tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable;

      if (exportOpen || isFormField) return;

      if (e.code === 'Space' && activeTab === 'generator') {
        e.preventDefault();
        regenerate();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (
        ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') ||
        ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'z')
      ) {
        e.preventDefault();
        handleRedo();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, exportOpen, regenerate, handleUndo, handleRedo]);

  const paletteHexes = useMemo(() => extractSolidHexes(items), [items]);
  const auraColorA = paletteHexes[0] ?? '#0284C7';
  const auraColorB = paletteHexes[Math.min(1, paletteHexes.length - 1)] ?? '#14B8A6';
  const auraColorC = paletteHexes[Math.min(2, paletteHexes.length - 1)] ?? '#F43F5E';

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#F4F7FB] text-[#0B1324] transition-colors duration-300 dark:bg-[#070D19] dark:text-[#F8FAFC]">
      {/* Subtle Live Palette-Reactive Ambient Chromatic Wash */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-0 h-[480px] opacity-20 blur-3xl transition-all duration-700 dark:opacity-25"
        style={{
          background: `radial-gradient(ellipse 52% 60% at 12% 0%, ${auraColorA}, transparent 72%), radial-gradient(ellipse 48% 55% at 52% 0%, ${auraColorB}, transparent 72%), radial-gradient(ellipse 52% 60% at 88% 0%, ${auraColorC}, transparent 72%)`,
        }}
      />

      <TopBar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        savedCount={savedPalettes.length}
        onOpenExport={() => setExportOpen(true)}
        isDarkTheme={isDarkTheme}
        onToggleTheme={() => setIsDarkTheme((prev) => !prev)}
        accentColors={paletteHexes}
      />

      <main className="relative z-10 flex-1">
        <div key={activeTab} className="animate-view-enter">
          {activeTab === 'generator' && (
            <>
              <GeneratorToolbar
                mode={mode}
                onModeChange={handleModeChange}
                harmonyRule={harmonyRule}
                onHarmonyRuleChange={handleHarmonyRuleChange}
                count={count}
                onCountChange={handleCountChange}
                gradientType={gradientType}
                onGradientTypeChange={handleGradientTypeChange}
                gradientStops={gradientStops}
                onGradientStopsChange={handleGradientStopsChange}
                gradientAngle={gradientAngle}
                onGradientAngleChange={handleGradientAngleChange}
                colorFormat={colorFormat}
                onColorFormatChange={setColorFormat}
                visionMode={visionMode}
                onVisionModeChange={setVisionMode}
                canUndo={historyIndex > 0}
                canRedo={historyIndex < history.length - 1}
                onUndo={handleUndo}
                onRedo={handleRedo}
                onGenerate={() => regenerate()}
                genPulse={genPulse}
                onSavePalette={handleSavePalette}
                isDarkTheme={isDarkTheme}
                onToggleTheme={() => setIsDarkTheme((prev) => !prev)}
              />

              <PaletteStage
                items={items}
                colorFormat={colorFormat}
                visionMode={visionMode}
                onCopy={handleCopy}
                onToggleLock={handleToggleLock}
                onUpdateSolidHex={handleUpdateSolidHex}
                onUpdateGradient={handleUpdateGradient}
                onMoveItem={handleMoveItem}
              />
            </>
          )}

          {activeTab === 'mixer' && (
            <MixBlendStudio
              colorFormat={colorFormat}
              paletteHexes={paletteHexes}
              onCopy={handleCopy}
              onSendScaleToGenerator={handleSendScaleToGenerator}
            />
          )}

          {activeTab === 'contrast' && (
            <ContrastPreviewStudio paletteHexes={paletteHexes} onCopy={handleCopy} />
          )}

          {activeTab === 'saved' && (
            <SavedPalettesView
              savedPalettes={savedPalettes}
              onLoadPalette={handleLoadPalette}
              onDeletePalette={handleDeleteSaved}
              onCopy={handleCopy}
              onGoToGenerator={() => setActiveTab('generator')}
            />
          )}

          {activeTab === 'tutorial' && (
            <TutorialView
              onNavigate={setActiveTab}
              onOpenExport={() => setExportOpen(true)}
              onCopy={handleCopy}
            />
          )}
        </div>
      </main>

      {/* Quiet Editorial Footer with Sapphire & Coral Accent */}
      <footer className="relative z-10 border-t border-slate-200/80 bg-white/75 py-5 backdrop-blur-md transition-colors duration-300 dark:border-slate-800/80 dark:bg-[#0A1120]/80">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 text-xs text-slate-500 sm:px-6 lg:px-8 dark:text-slate-400">
          <p>
            Made by{' '}
            <a
              href="https://md-ahsanur-rahaman.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-sky-700 underline decoration-sky-300 underline-offset-4 transition-colors duration-200 hover:text-rose-600 hover:decoration-rose-400 dark:text-sky-400 dark:decoration-sky-700 dark:hover:text-rose-400"
            >
              Md. Ahsanur Rahaman
            </a>
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setIsDarkTheme((prev) => !prev)}
              className="font-medium text-slate-600 transition-colors duration-200 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white"
            >
              {isDarkTheme ? 'Light Mode' : 'Dark Mode'}
            </button>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('tutorial')}
              className="font-medium text-sky-700 transition-colors duration-200 hover:text-rose-600 dark:text-sky-400 dark:hover:text-rose-400"
            >
              Tutorial (বাংলা / EN)
            </button>
            <span aria-hidden="true" className="hidden text-slate-300 sm:inline dark:text-slate-700">
              ·
            </span>
            <p className="hidden sm:block">
              Press <kbd className="font-mono font-medium text-slate-700 dark:text-slate-300">Space</kbd> to generate
            </p>
          </div>
        </div>
      </footer>

      <ExportModal
        isOpen={exportOpen}
        items={items}
        onClose={() => setExportOpen(false)}
        onCopy={handleCopy}
      />

      {/* Crisp Non-Blocking Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="animate-toast fixed bottom-6 left-1/2 z-50 flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-600 to-teal-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-sky-600/25"
        >
          <Check className="h-3.5 w-3.5 shrink-0" />
          <span className="max-w-[280px] truncate font-mono">{toast}</span>
        </div>
      )}
    </div>
  );
}
