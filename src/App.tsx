import { useCallback, useEffect, useState } from 'react';
import Header from './components/Header';
import SearchView from './components/SearchView';
import SettingsModal from './components/SettingsModal';
import StudioView from './components/StudioView';
import VaultView from './components/VaultView';
import { useVault } from './hooks/useVault';
import { fetchDailyAdvice, fetchRandomAdvice } from './services/adviceApi';
import {
  AdviceCategory,
  AdviceSlip,
  AppView,
  CardRatio,
  CardThemeId,
  QuoteFontId,
  StudioMode,
} from './types/advice';

const DARK_MODE_KEY = 'get-advice:dark-mode:v1';
const THEME_KEY = 'get-advice:theme:v1';
const FONT_KEY = 'get-advice:quote-font:v1';
const FOOTER_KEY = 'get-advice:show-footer:v1';

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('studio');
  const [studioMode, setStudioMode] = useState<StudioMode>('daily');
  const [category, setCategory] = useState<AdviceCategory>('all');
  const [slip, setSlip] = useState<AdviceSlip | null>(null);
  const [dateKey, setDateKey] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const [themeId, setThemeId] = useState<CardThemeId>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY) as CardThemeId | null;
      if (saved) return saved;
    } catch {
      // Ignore storage read errors
    }
    return 'midnight';
  });

  const [quoteFont, setQuoteFont] = useState<QuoteFontId>(() => {
    try {
      const saved = localStorage.getItem(FONT_KEY) as QuoteFontId | null;
      if (saved) return saved;
    } catch {
      // Ignore storage read errors
    }
    return 'newsreader';
  });

  const [showFooter, setShowFooter] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(FOOTER_KEY);
      if (saved !== null) return saved === 'true';
    } catch {
      // Ignore storage read errors
    }
    return true;
  });

  const [ratio, setRatio] = useState<CardRatio>('landscape');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(DARK_MODE_KEY);
      if (saved !== null) return saved === 'true';
    } catch {
      // Ignore storage read errors
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  const {
    savedSlips,
    isSaved,
    getSaved,
    toggleSave,
    updateEntry,
    removeEntry,
    exportVaultJson,
    importVaultJson,
  } = useVault();

  useEffect(() => {
    try {
      localStorage.setItem(DARK_MODE_KEY, String(darkMode));
      localStorage.setItem(THEME_KEY, themeId);
      localStorage.setItem(FONT_KEY, quoteFont);
      localStorage.setItem(FOOTER_KEY, String(showFooter));
    } catch {
      // Ignore storage write errors
    }
  }, [darkMode, themeId, quoteFont, showFooter]);

  const loadDaily = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError('');
    try {
      const result = await fetchDailyAdvice(signal);
      setSlip(result.slip);
      setDateKey(result.dateKey);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError('Could not load daily advice. Check your connection.');
      }
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  const loadRandom = useCallback(
    async (targetCategory: AdviceCategory = category, signal?: AbortSignal) => {
      setLoading(true);
      setError('');
      try {
        const next = await fetchRandomAdvice(signal, targetCategory, slip?.id);
        setSlip(next);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setError('Could not load advice. Please try again.');
        }
      } finally {
        if (!signal?.aborted) setLoading(false);
      }
    },
    [category, slip?.id]
  );

  useEffect(() => {
    const controller = new AbortController();
    if (studioMode === 'daily') {
      loadDaily(controller.signal);
    }
    return () => controller.abort();
  }, [studioMode, loadDaily]);

  const handleModeChange = (nextMode: StudioMode) => {
    setStudioMode(nextMode);
    if (nextMode === 'shuffle') {
      loadRandom(category);
    }
  };

  const handleCategoryChange = (nextCategory: AdviceCategory) => {
    setCategory(nextCategory);
    setStudioMode('shuffle');
    loadRandom(nextCategory);
  };

  const handleOpenInStudio = (targetSlip: AdviceSlip) => {
    setSlip(targetSlip);
    setStudioMode('shuffle');
    const existing = getSaved(targetSlip.id);
    if (existing?.themeId) {
      setThemeId(existing.themeId);
    }
    setActiveView('studio');
  };

  const handleThemeChange = (nextTheme: CardThemeId) => {
    setThemeId(nextTheme);
    if (slip && isSaved(slip.id)) {
      updateEntry(slip.id, { themeId: nextTheme });
    }
  };

  return (
    <div
      className={`min-h-screen transition-colors ${
        darkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-stone-50 text-zinc-900'
      }`}
    >
      <Header
        activeView={activeView}
        onSelectView={setActiveView}
        vaultCount={savedSlips.length}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(prev => !prev)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        {activeView === 'studio' && (
          <StudioView
            slip={slip}
            mode={studioMode}
            category={category}
            dateKey={dateKey}
            loading={loading}
            error={error}
            themeId={themeId}
            quoteFont={quoteFont}
            ratio={ratio}
            showFooter={showFooter}
            savedEntry={slip ? getSaved(slip.id) : undefined}
            darkMode={darkMode}
            onModeChange={handleModeChange}
            onCategoryChange={handleCategoryChange}
            onNextRandom={() => loadRandom(category)}
            onThemeChange={handleThemeChange}
            onRatioChange={setRatio}
            onToggleSave={() => {
              if (slip) toggleSave(slip, themeId, studioMode === 'daily');
            }}
            onUpdateNote={(id, note) => updateEntry(id, { note })}
            onOpenSearch={() => setActiveView('search')}
          />
        )}

        {activeView === 'search' && (
          <SearchView
            savedSlips={savedSlips}
            isSaved={isSaved}
            onToggleSave={target => toggleSave(target, themeId, false)}
            onOpenInStudio={handleOpenInStudio}
            darkMode={darkMode}
          />
        )}

        {activeView === 'vault' && (
          <VaultView
            savedSlips={savedSlips}
            onUpdateEntry={updateEntry}
            onRemoveEntry={removeEntry}
            onOpenInStudio={handleOpenInStudio}
            onGoToStudio={() => setActiveView('studio')}
            onExportJson={exportVaultJson}
            onImportJson={importVaultJson}
            darkMode={darkMode}
          />
        )}
      </main>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        themeId={themeId}
        onThemeChange={handleThemeChange}
        quoteFont={quoteFont}
        onQuoteFontChange={setQuoteFont}
        ratio={ratio}
        onRatioChange={setRatio}
        showFooter={showFooter}
        onToggleFooter={() => setShowFooter(prev => !prev)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(prev => !prev)}
      />
    </div>
  );
}
