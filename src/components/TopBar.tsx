import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronRight, Download, Menu, Moon, Sun, X } from 'lucide-react';
import type { WorkspaceTab } from '../types/palette';

interface TopBarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  savedCount: number;
  onOpenExport: () => void;
  isDarkTheme: boolean;
  onToggleTheme: () => void;
  accentColors: string[];
}

const NAV_ITEMS: ReadonlyArray<{
  id: WorkspaceTab;
  label: string;
  mobileHint: string;
}> = [
  { id: 'generator', label: 'Generator', mobileHint: 'Harmonies, RGB, dark tones & gradients' },
  { id: 'mixer', label: 'Mix & Blend', mobileHint: 'OKLCH, HSL & RGB color mixing lab' },
  { id: 'contrast', label: 'Contrast', mobileHint: 'WCAG AA/AAA checker & live UI preview' },
  { id: 'saved', label: 'Saved', mobileHint: 'Your saved library & studio presets' },
  { id: 'tutorial', label: 'Tutorial', mobileHint: 'বাংলা ও English complete guide' },
];

export function TopBar({
  activeTab,
  onSelectTab,
  savedCount,
  onOpenExport,
  isDarkTheme,
  onToggleTheme,
  accentColors,
}: TopBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleSelect = (tab: WorkspaceTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
  };

  const spectrumStops =
    accentColors.length >= 2
      ? accentColors.slice(0, 6).join(', ')
      : '#0284C7, #14B8A6, #F43F5E, #F59E0B';

  const mobileMenuModal =
    mobileMenuOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation menu"
            onClick={() => setMobileMenuOpen(false)}
            className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm md:hidden"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="animate-modal-panel w-full max-w-sm overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0E1729]"
            >
              {/* Chromatic Top Hairline */}
              <div
                aria-hidden="true"
                className="h-[3px] w-full"
                style={{ background: `linear-gradient(90deg, ${spectrumStops})` }}
              />

              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800/80">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/color.png"
                    alt=""
                    width={22}
                    height={22}
                    className="h-[22px] w-[22px] rounded-md object-cover"
                  />
                  <span className="font-display text-base font-bold tracking-tight text-slate-950 dark:text-white">
                    Menu
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-950 active:scale-95 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Navigation Links */}
              <nav aria-label="Mobile navigation" className="p-2.5">
                <div className="space-y-1">
                  {NAV_ITEMS.map((item, idx) => {
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        style={{ animationDelay: `${idx * 30}ms` }}
                        className={`animate-swatch-enter flex min-h-[54px] w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all duration-150 active:scale-[0.98] ${
                          isActive
                            ? 'bg-sky-50 text-sky-700 dark:bg-sky-500/12 dark:text-sky-300'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className={`text-sm ${isActive ? 'font-semibold' : 'font-medium'}`}>
                              {item.label}
                            </span>
                            {item.id === 'saved' && savedCount > 0 && (
                              <span className="font-mono text-xs tabular-nums text-sky-600 dark:text-sky-400">
                                · {savedCount}
                              </span>
                            )}
                            {isActive && (
                              <span className="font-mono text-[11px] text-sky-600 dark:text-sky-400">
                                · Active
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                            {item.mobileHint}
                          </p>
                        </div>
                        <ChevronRight
                          className={`h-4 w-4 shrink-0 transition-transform ${
                            isActive ? 'text-sky-600 dark:text-sky-400' : 'text-slate-400'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </nav>

              {/* Modal Footer: Theme Switch & Quick Export */}
              <div className="flex items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-3.5 dark:border-slate-800/80 dark:bg-[#09101E]/80">
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-xs font-medium text-slate-800 transition-all hover:bg-slate-100 active:scale-[0.97] dark:border-slate-700 dark:bg-[#0E1729] dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  {isDarkTheme ? (
                    <Sun className="h-4 w-4 text-amber-400" />
                  ) : (
                    <Moon className="h-4 w-4 text-sky-600" />
                  )}
                  <span>{isDarkTheme ? 'Light Mode' : 'Dark Mode'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenExport();
                  }}
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-950 px-4 text-xs font-semibold text-white shadow-sm shadow-black/25 transition-all hover:bg-neutral-800 active:scale-[0.97] dark:border-slate-700/90 dark:bg-[#050811] dark:hover:bg-black"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Export</span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl transition-colors duration-300 dark:border-slate-800/80 dark:bg-[#0A1120]/88">
        {/* Live Palette-Reactive Chromatic Hairline Strip */}
        <div
          aria-hidden="true"
          className="h-[3px] w-full transition-all duration-500"
          style={{ background: `linear-gradient(90deg, ${spectrumStops})` }}
        />

        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6 lg:px-8">
          {/* Zone 1: Single-Line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleSelect('generator')}
            className="group flex shrink-0 items-center gap-2.5 text-left whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-600 dark:focus-visible:outline-sky-400"
          >
            <img
              src="/color.png"
              alt=""
              width={24}
              height={24}
              className="h-6 w-6 rounded-md object-cover transition-transform duration-200 group-hover:scale-105"
            />
            <span className="font-display text-base font-bold tracking-tight text-slate-950 dark:text-white">
              Chroma Studio
            </span>
          </button>

          {/* Zone 2: Desktop Single-Line Nav Links */}
          <nav
            aria-label="Primary studio navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`relative py-4 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:focus-visible:outline-sky-400 ${
                    isActive
                      ? 'text-sky-700 dark:text-sky-400'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'saved' && savedCount > 0 && (
                    <span className="ml-1.5 font-mono text-xs tabular-nums text-sky-600/80 dark:text-sky-400/80">
                      {savedCount}
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className={`absolute right-0 bottom-0 left-0 h-[2.5px] origin-center rounded-full bg-gradient-to-r from-sky-500 via-teal-400 to-rose-500 transition-all duration-200 ${
                      isActive ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Toggle, Primary Export Action & Mobile Menu Trigger */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onToggleTheme}
              title={isDarkTheme ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label={isDarkTheme ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-all duration-150 hover:bg-slate-100 hover:text-slate-950 active:scale-95 dark:border-slate-700/80 dark:bg-[#0E1729] dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              {isDarkTheme ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-sky-600" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenExport}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-950 px-3.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 shadow-sm shadow-black/25 transition-all duration-200 hover:bg-neutral-800 hover:border-neutral-600 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 sm:px-4 dark:border-slate-700/90 dark:bg-[#050811] dark:hover:bg-black dark:hover:border-slate-500"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export</span>
            </button>

            {/* Mobile Modal Trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-haspopup="dialog"
              aria-expanded={mobileMenuOpen}
              aria-label="Open navigation menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-800 transition-all duration-150 hover:bg-slate-100 active:scale-95 md:hidden dark:border-slate-700/80 dark:bg-[#0E1729] dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {mobileMenuModal}
    </>
  );
}
