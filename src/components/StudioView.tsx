import { useCallback, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import {
  Bookmark,
  Calendar,
  Check,
  Copy,
  Download,
  RefreshCw,
  Share2,
  Shuffle,
} from 'lucide-react';
import { ADVICE_CATEGORIES } from '../data/curatedAdvice';
import { CARD_RATIOS, CARD_THEMES, QUOTE_FONTS } from '../data/themes';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import {
  AdviceCategory,
  AdviceSlip,
  CardRatio,
  CardThemeId,
  QuoteFontId,
  SavedSlip,
  StudioMode,
} from '../types/advice';
import SlidingTabs, { SlidingTabItem } from './SlidingTabs';

interface StudioViewProps {
  slip: AdviceSlip | null;
  mode: StudioMode;
  category: AdviceCategory;
  dateKey: string;
  loading: boolean;
  error: string;
  themeId: CardThemeId;
  quoteFont: QuoteFontId;
  ratio: CardRatio;
  showFooter: boolean;
  savedEntry?: SavedSlip;
  darkMode: boolean;
  onModeChange: (mode: StudioMode) => void;
  onCategoryChange: (category: AdviceCategory) => void;
  onNextRandom: () => void;
  onThemeChange: (themeId: CardThemeId) => void;
  onRatioChange: (ratio: CardRatio) => void;
  onToggleSave: () => void;
  onUpdateNote: (id: number, note: string) => void;
  onOpenSearch: () => void;
}

const SPARKLE_OFFSETS = [
  { tx: '-26px', ty: '-22px' },
  { tx: '0px', ty: '-30px' },
  { tx: '26px', ty: '-22px' },
  { tx: '-28px', ty: '16px' },
  { tx: '28px', ty: '16px' },
  { tx: '0px', ty: '26px' },
];

export default function StudioView({
  slip,
  mode,
  category,
  dateKey,
  loading,
  error,
  themeId,
  quoteFont,
  ratio,
  showFooter,
  savedEntry,
  darkMode,
  onModeChange,
  onCategoryChange,
  onNextRandom,
  onThemeChange,
  onRatioChange,
  onToggleSave,
  onUpdateNote,
  onOpenSearch,
}: StudioViewProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [copied, setCopied] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [shuffleSpinCount, setShuffleSpinCount] = useState(0);
  const [justSaved, setJustSaved] = useState(false);

  const theme = CARD_THEMES[themeId];
  const font = QUOTE_FONTS[quoteFont];
  const ratioMeta = CARD_RATIOS[ratio];
  const isSaved = Boolean(savedEntry);

  const modeTabs: Array<SlidingTabItem<StudioMode>> = [
    { id: 'daily', label: 'Daily Slip', icon: <Calendar className="h-3.5 w-3.5" /> },
    { id: 'shuffle', label: 'Shuffle', icon: <Shuffle className="h-3.5 w-3.5" /> },
  ];

  const triggerNext = useCallback(() => {
    setShuffleSpinCount(c => c + 1);
    if (mode === 'daily') {
      onModeChange('shuffle');
    } else {
      onNextRandom();
    }
  }, [mode, onModeChange, onNextRandom]);

  const handleSaveClick = useCallback(() => {
    if (!slip) return;
    if (!isSaved) {
      setJustSaved(true);
      window.setTimeout(() => setJustSaved(false), 600);
    }
    onToggleSave();
  }, [slip, isSaved, onToggleSave]);

  const handleCopy = useCallback(async () => {
    if (!slip) return;
    try {
      await navigator.clipboard.writeText(`"${slip.advice}"`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setStatusMessage('Clipboard permission unavailable.');
    }
  }, [slip]);

  const handleShare = useCallback(async () => {
    if (!slip) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Get Advice',
          text: `"${slip.advice}"`,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to copy
      }
    }
    await handleCopy();
  }, [slip, handleCopy]);

  const handleExportPng = useCallback(async () => {
    if (!cardRef.current || !slip || exporting) return;
    setExporting(true);
    setStatusMessage('');
    try {
      const dataUrl = await toPng(cardRef.current, { pixelRatio: 2, cacheBust: true });
      const link = document.createElement('a');
      link.download = `advice-${slip.id}-${themeId}.png`;
      link.href = dataUrl;
      link.click();
      setStatusMessage('Card exported as PNG.');
      setTimeout(() => setStatusMessage(''), 2500);
    } catch {
      setStatusMessage('Could not export image. Please try again.');
    } finally {
      setExporting(false);
    }
  }, [slip, themeId, exporting]);

  useKeyboardShortcuts({
    onNext: triggerNext,
    onSave: handleSaveClick,
    onSearch: onOpenSearch,
    onExport: handleExportPng,
  });

  const surfaceClass = darkMode
    ? 'border-zinc-800 bg-zinc-900/70 text-zinc-200'
    : 'border-stone-200 bg-white text-zinc-800';

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      {/* Mode + Theme Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SlidingTabs
          items={modeTabs}
          value={mode}
          onChange={onModeChange}
          ariaLabel="Advice mode"
          darkMode={darkMode}
          containerClassName={`border ${darkMode ? 'border-zinc-800' : 'border-stone-200'}`}
          activeTextClassName={darkMode ? 'text-amber-300' : 'text-zinc-900'}
        />

        {/* Theme Swatches & Aspect Ratio */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5" role="group" aria-label="Card theme">
            {(Object.keys(CARD_THEMES) as CardThemeId[]).map(id => {
              const item = CARD_THEMES[id];
              const selected = id === themeId;
              return (
                <button
                  key={id}
                  type="button"
                  title={item.name}
                  aria-label={`Select ${item.name} theme`}
                  onClick={() => onThemeChange(id)}
                  className={`h-6 w-6 rounded-full border-2 transition-transform ${
                    selected ? 'scale-110 ring-2 ring-amber-400 ring-offset-2' : 'opacity-80 hover:opacity-100'
                  } ${darkMode ? 'ring-offset-zinc-950' : 'ring-offset-stone-50'}`}
                  style={{ backgroundColor: item.swatch, borderColor: item.border }}
                />
              );
            })}
          </div>

          <div
            className={`inline-flex rounded-lg border p-0.5 text-xs ${
              darkMode ? 'border-zinc-800 bg-zinc-900' : 'border-stone-200 bg-stone-100'
            }`}
            role="group"
            aria-label="Card aspect ratio"
          >
            {(Object.keys(CARD_RATIOS) as CardRatio[]).map(key => (
              <button
                key={key}
                type="button"
                onClick={() => onRatioChange(key)}
                className={`rounded-md px-2 py-1 font-mono text-[11px] transition-colors ${
                  ratio === key
                    ? darkMode
                      ? 'bg-zinc-800 text-white'
                      : 'bg-white text-zinc-900 shadow-xs'
                    : darkMode
                      ? 'text-zinc-400 hover:text-zinc-200'
                      : 'text-stone-500 hover:text-zinc-900'
                }`}
              >
                {CARD_RATIOS[key].label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Advice category">
        {ADVICE_CATEGORIES.map(item => {
          const active = mode === 'shuffle' && category === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onCategoryChange(item.id)}
              className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                active
                  ? 'border-amber-500 bg-amber-500/15 text-amber-500'
                  : darkMode
                    ? 'border-zinc-800 bg-zinc-900/60 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                    : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:text-zinc-900'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Editorial Advice Card (Exportable via html-to-image) */}
      <div className="flex justify-center">
        <div
          ref={cardRef}
          className={`relative flex w-full flex-col justify-between overflow-hidden rounded-3xl border p-8 shadow-xl transition-all duration-300 sm:p-12 ${ratioMeta.className}`}
          style={{
            background: theme.background,
            color: theme.text,
            borderColor: theme.border,
          }}
        >
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em]" style={{ color: theme.muted }}>
            <span>
              {mode === 'daily'
                ? `Daily Slip · ${dateKey}`
                : slip?.category
                  ? `Wisdom · ${slip.category}`
                  : 'Wisdom Studio'}
            </span>
            {slip && <span>#{slip.id}</span>}
          </div>

          <div className="my-auto py-6">
            <span
              className="mb-3 block font-serif text-5xl leading-none select-none"
              style={{ color: theme.accent }}
              aria-hidden="true"
            >
              &ldquo;
            </span>
            {loading ? (
              <div className="space-y-3 animate-pulse">
                <div className="h-7 w-5/6 rounded-lg bg-current/15" />
                <div className="h-7 w-3/5 rounded-lg bg-current/15" />
              </div>
            ) : error ? (
              <p role="alert" className="text-lg font-medium text-rose-400">
                {error}
              </p>
            ) : (
              <blockquote
                className={`${font.fontClass} tracking-tight ${
                  (slip?.advice.length ?? 0) > 110
                    ? 'text-xl leading-relaxed sm:text-2xl sm:leading-relaxed'
                    : 'text-2xl leading-snug sm:text-4xl sm:leading-snug'
                }`}
              >
                {slip?.advice ?? 'Find advice for today.'}
              </blockquote>
            )}
          </div>

          {showFooter && (
            <div className="flex items-center justify-between text-xs" style={{ color: theme.muted }}>
              <span>Get Advice · Wisdom Studio</span>
              <span>{theme.name}</span>
            </div>
          )}
        </div>
      </div>

      {/* Primary Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={triggerNext}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 shadow-sm transition hover:bg-amber-400 active:scale-[0.98] disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 transition-transform duration-500 ease-out ${loading ? 'animate-spin' : ''}`}
              style={!loading ? { transform: `rotate(${shuffleSpinCount * 360}deg)` } : undefined}
            />
            <span>{mode === 'daily' ? 'Shuffle New' : 'Next Advice'}</span>
          </button>

          <button
            type="button"
            onClick={handleSaveClick}
            disabled={!slip}
            className={`relative inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition active:scale-[0.97] ${
              isSaved
                ? 'border-amber-500/40 bg-amber-500/15 text-amber-500 shadow-[0_0_20px_-6px_rgba(245,158,11,0.5)]'
                : `${surfaceClass} hover:opacity-90`
            }`}
          >
            {justSaved && (
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-visible">
                {SPARKLE_OFFSETS.map((offset, idx) => (
                  <span
                    key={idx}
                    className="animate-sparkle-burst absolute top-1/2 left-1/2 h-1.5 w-1.5 rounded-full bg-amber-400"
                    style={
                      {
                        '--tx': offset.tx,
                        '--ty': offset.ty,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </span>
            )}
            <Bookmark
              className={`h-4 w-4 transition-transform ${isSaved ? 'fill-current' : ''} ${
                justSaved ? 'animate-save-pop' : ''
              }`}
            />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!slip}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${surfaceClass}`}
          >
            {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>

          <button
            type="button"
            onClick={handleShare}
            disabled={!slip}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${surfaceClass}`}
          >
            <Share2 className="h-4 w-4" />
            <span>Share</span>
          </button>

          <button
            type="button"
            onClick={handleExportPng}
            disabled={!slip || exporting}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-medium transition ${surfaceClass}`}
          >
            <Download className="h-4 w-4" />
            <span>{exporting ? 'Exporting…' : 'PNG'}</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <p role="status" className="text-center text-xs font-medium text-amber-500">
          {statusMessage}
        </p>
      )}

      {/* Inline Reflection Note when Saved */}
      {savedEntry && (
        <div className={`rounded-2xl border p-4 transition-colors ${surfaceClass}`}>
          <label
            htmlFor="studio-reflection-note"
            className="mb-2 block text-xs font-semibold uppercase tracking-wider opacity-70"
          >
            Personal Reflection (Saved to Vault)
          </label>
          <textarea
            id="studio-reflection-note"
            rows={2}
            value={savedEntry.note}
            onChange={event => onUpdateNote(savedEntry.id, event.target.value)}
            placeholder="Why does this resonate today? Add a quick note..."
            className={`w-full resize-none rounded-xl border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 ${
              darkMode
                ? 'border-zinc-800 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500'
                : 'border-stone-200 bg-stone-50 text-zinc-900 placeholder:text-stone-400'
            }`}
          />
        </div>
      )}

      {/* Keyboard Shortcuts Hint */}
      <div
        className={`flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs ${
          darkMode ? 'text-zinc-500' : 'text-stone-500'
        }`}
      >
        <span>
          <kbd className="rounded border border-current/25 px-1.5 py-0.5 font-mono text-[10px]">Space</kbd> Next
        </span>
        <span>
          <kbd className="rounded border border-current/25 px-1.5 py-0.5 font-mono text-[10px]">S</kbd> Save
        </span>
        <span>
          <kbd className="rounded border border-current/25 px-1.5 py-0.5 font-mono text-[10px]">E</kbd> Export PNG
        </span>
        <span>
          <kbd className="rounded border border-current/25 px-1.5 py-0.5 font-mono text-[10px]">/</kbd> Search
        </span>
      </div>
    </div>
  );
}
