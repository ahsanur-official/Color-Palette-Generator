import { useEffect, useState } from 'react';
import { Copy, Download, ImageDown, X } from 'lucide-react';
import { buildExportCode, downloadPalettePng } from '../lib/colorEngine';
import type { PaletteItem } from '../types/palette';

interface ExportModalProps {
  isOpen: boolean;
  items: PaletteItem[];
  onClose: () => void;
  onCopy: (text: string, label?: string) => void;
}

type ExportFormat = 'css' | 'tailwind' | 'scss' | 'json' | 'svg';

const FORMAT_TABS: ReadonlyArray<{ id: ExportFormat; label: string; ext: string; mime: string }> = [
  { id: 'css', label: 'CSS Variables', ext: 'css', mime: 'text/css' },
  { id: 'tailwind', label: 'Tailwind v4', ext: 'css', mime: 'text/css' },
  { id: 'scss', label: 'SCSS', ext: 'scss', mime: 'text/plain' },
  { id: 'json', label: 'JSON', ext: 'json', mime: 'application/json' },
  { id: 'svg', label: 'SVG Strip', ext: 'svg', mime: 'image/svg+xml' },
];

export function ExportModal({ isOpen, items, onClose, onCopy }: ExportModalProps) {
  const [format, setFormat] = useState<ExportFormat>('css');

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const code = buildExportCode(items, format);
  const currentTab = FORMAT_TABS.find((t) => t.id === format)!;

  const handleDownloadFile = () => {
    const blob = new Blob([code], { type: currentTab.mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `chroma-palette.${currentTab.ext}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="export-modal-title"
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-panel w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0E1729]"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h2
              id="export-modal-title"
              className="font-display text-lg font-semibold text-slate-950 dark:text-white"
            >
              Export Palette
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {items.length} swatches ready for design tokens or visual handoff
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close export modal"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {/* Format Tabs */}
          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1 dark:bg-[#070D19] dark:ring-1 dark:ring-slate-800">
            {FORMAT_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFormat(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-200 ${
                  format === tab.id
                    ? 'bg-white text-sky-700 shadow-2xs dark:bg-sky-600 dark:text-white'
                    : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Code Preview */}
          <pre
            key={format}
            className="animate-view-enter mt-4 max-h-72 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800 dark:border-slate-800 dark:bg-[#060B15] dark:text-slate-200"
          >
            <code>{code}</code>
          </pre>

          {/* Actions */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => downloadPalettePng(items)}
              className="inline-flex h-9 items-center gap-2 rounded-lg border border-sky-200 bg-sky-50/70 px-3.5 text-xs font-medium text-sky-800 transition-all duration-200 hover:bg-sky-100 active:scale-[0.97] dark:border-sky-800/80 dark:bg-sky-950/40 dark:text-sky-300 dark:hover:bg-sky-900/60"
            >
              <ImageDown className="h-3.5 w-3.5" />
              <span>Download PNG Card</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadFile}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 text-xs font-medium text-slate-700 transition-all duration-200 hover:bg-slate-50 hover:text-slate-950 active:scale-[0.97] dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download .{currentTab.ext}</span>
              </button>
              <button
                type="button"
                onClick={() => onCopy(code, `${currentTab.label} snippet`)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-950 px-4 text-xs font-semibold text-white shadow-sm shadow-black/25 transition-all duration-200 hover:bg-neutral-800 active:scale-[0.97] dark:border-slate-700/90 dark:bg-[#050811] dark:hover:bg-black dark:hover:border-slate-500"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Copy Code</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
