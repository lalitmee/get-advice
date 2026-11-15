import { useEffect, useState } from 'react';
import { Check, Keyboard, Layout, Palette, X } from 'lucide-react';
import { CARD_RATIOS, CARD_THEMES, QUOTE_FONTS } from '../data/themes';
import { CardRatio, CardThemeId, QuoteFontId } from '../types/advice';
import SlidingTabs, { SlidingTabItem } from './SlidingTabs';

type SettingsTab = 'appearance' | 'card' | 'shortcuts';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  themeId: CardThemeId;
  onThemeChange: (themeId: CardThemeId) => void;
  quoteFont: QuoteFontId;
  onQuoteFontChange: (fontId: QuoteFontId) => void;
  ratio: CardRatio;
  onRatioChange: (ratio: CardRatio) => void;
  showFooter: boolean;
  onToggleFooter: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const SHORTCUTS = [
  { keys: ['Space', '→'], label: 'Load next advice slip' },
  { keys: ['S'], label: 'Save or remove from Vault' },
  { keys: ['E'], label: 'Export current card as PNG' },
  { keys: ['/'], label: 'Jump to Search' },
];

export default function SettingsModal({
  open,
  onClose,
  themeId,
  onThemeChange,
  quoteFont,
  onQuoteFontChange,
  ratio,
  onRatioChange,
  showFooter,
  onToggleFooter,
  darkMode,
  onToggleDarkMode,
}: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<SettingsTab>('appearance');

  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const theme = CARD_THEMES[themeId];
  const font = QUOTE_FONTS[quoteFont];

  const tabs: Array<SlidingTabItem<SettingsTab>> = [
    { id: 'appearance', label: 'Appearance', icon: <Palette className="h-3.5 w-3.5" /> },
    { id: 'card', label: 'Card & Export', icon: <Layout className="h-3.5 w-3.5" /> },
    { id: 'shortcuts', label: 'Shortcuts', icon: <Keyboard className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-xs"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Studio Settings"
        className={`relative z-10 flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border shadow-2xl ${
          darkMode
            ? 'border-zinc-800 bg-zinc-950 text-zinc-100'
            : 'border-stone-200 bg-stone-50 text-zinc-900'
        }`}
      >
        {/* Modal Header */}
        <div
          className={`flex items-center justify-between border-b px-6 py-4 ${
            darkMode ? 'border-zinc-800' : 'border-stone-200'
          }`}
        >
          <h2 className="text-base font-semibold tracking-tight">Studio Settings</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className={`rounded-lg p-1.5 transition-colors ${
              darkMode
                ? 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100'
                : 'text-stone-500 hover:bg-stone-200'
            }`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="px-6 pt-4">
          <SlidingTabs
            items={tabs}
            value={activeTab}
            onChange={setActiveTab}
            ariaLabel="Settings sections"
            darkMode={darkMode}
            containerClassName="w-full justify-between"
          />
        </div>

        {/* Tab Content */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Compact Live Preview for Appearance & Card tabs */}
          {activeTab !== 'shortcuts' && (
            <div
              className="rounded-2xl border p-4 transition-all"
              style={{
                background: theme.background,
                color: theme.text,
                borderColor: theme.border,
              }}
            >
              <p className={`${font.fontClass} text-base leading-snug`}>
                &ldquo;Clarity comes from action, not from staring at a blank page.&rdquo;
              </p>
              {showFooter && (
                <div
                  className="mt-3 flex items-center justify-between text-[11px]"
                  style={{ color: theme.muted }}
                >
                  <span>Get Advice · Wisdom Studio</span>
                  <span>{theme.name}</span>
                </div>
              )}
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-5">
              <section className="space-y-2.5">
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-stone-500'}`}>
                  Card Theme
                </h3>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {(Object.keys(CARD_THEMES) as CardThemeId[]).map(id => {
                    const item = CARD_THEMES[id];
                    const selected = id === themeId;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onThemeChange(id)}
                        className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left text-xs font-medium transition ${
                          selected
                            ? 'border-amber-500 bg-amber-500/10 text-amber-500'
                            : darkMode
                              ? 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700'
                              : 'border-stone-200 bg-white hover:border-stone-300'
                        }`}
                      >
                        <span
                          className="h-4 w-4 shrink-0 rounded-full border"
                          style={{ backgroundColor: item.swatch, borderColor: item.border }}
                        />
                        <span className="truncate">{item.name}</span>
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-2.5">
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-stone-500'}`}>
                  Quote Font
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.keys(QUOTE_FONTS) as QuoteFontId[]).map(id => {
                    const item = QUOTE_FONTS[id];
                    const selected = id === quoteFont;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => onQuoteFontChange(id)}
                        className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                          selected
                            ? 'border-amber-500 bg-amber-500/10'
                            : darkMode
                              ? 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700'
                              : 'border-stone-200 bg-white hover:border-stone-300'
                        }`}
                      >
                        <div>
                          <span className={`block text-sm ${item.fontClass}`}>{item.name}</span>
                          <span className={`text-[11px] ${darkMode ? 'text-zinc-400' : 'text-stone-500'}`}>
                            {item.styleLabel}
                          </span>
                        </div>
                        {selected && <Check className="h-4 w-4 shrink-0 text-amber-500" />}
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="flex items-center justify-between rounded-xl border border-current/10 px-4 py-3">
                <div>
                  <span className="block text-sm font-medium">App Interface</span>
                  <span className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-stone-500'}`}>
                    Currently using {darkMode ? 'Dark' : 'Light'} mode
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onToggleDarkMode}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                    darkMode
                      ? 'border-zinc-700 bg-zinc-900 hover:bg-zinc-800'
                      : 'border-stone-200 bg-white hover:bg-stone-100'
                  }`}
                >
                  Switch to {darkMode ? 'Light' : 'Dark'}
                </button>
              </section>
            </div>
          )}

          {activeTab === 'card' && (
            <div className="space-y-5">
              <section className="space-y-2.5">
                <h3 className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-stone-500'}`}>
                  Export Aspect Ratio
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.keys(CARD_RATIOS) as CardRatio[]).map(key => {
                    const selected = ratio === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => onRatioChange(key)}
                        className={`rounded-xl border py-2.5 font-mono text-xs font-medium transition ${
                          selected
                            ? 'border-amber-500 bg-amber-500/15 text-amber-500'
                            : darkMode
                              ? 'border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:border-zinc-700'
                              : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                        }`}
                      >
                        {CARD_RATIOS[key].label}
                      </button>
                    );
                  })}
                </div>
              </section>

              <section className="flex items-center justify-between rounded-xl border border-current/10 px-4 py-3">
                <div>
                  <span className="block text-sm font-medium">Card Footer</span>
                  <span className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-stone-500'}`}>
                    Show branding &amp; theme name on PNG exports
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={showFooter}
                  onClick={onToggleFooter}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none ${
                    showFooter ? 'bg-amber-500' : darkMode ? 'bg-zinc-800' : 'bg-stone-300'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
                      showFooter ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </section>
            </div>
          )}

          {activeTab === 'shortcuts' && (
            <div className="space-y-2">
              {SHORTCUTS.map(item => (
                <div
                  key={item.label}
                  className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${
                    darkMode ? 'border-zinc-800 bg-zinc-900/60' : 'border-stone-200 bg-white'
                  }`}
                >
                  <span>{item.label}</span>
                  <div className="flex items-center gap-1.5">
                    {item.keys.map(k => (
                      <kbd
                        key={k}
                        className={`rounded-md border px-2 py-0.5 font-mono text-xs ${
                          darkMode ? 'border-zinc-700 bg-zinc-800 text-zinc-200' : 'border-stone-300 bg-stone-100 text-zinc-800'
                        }`}
                      >
                        {k}
                      </kbd>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
