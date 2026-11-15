import { Bookmark, Moon, Search, Settings, Sparkles, Sun } from 'lucide-react';
import { AppView } from '../types/advice';
import SlidingTabs, { SlidingTabItem } from './SlidingTabs';

interface HeaderProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  vaultCount: number;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenSettings: () => void;
}

export default function Header({
  activeView,
  onSelectView,
  vaultCount,
  darkMode,
  onToggleDarkMode,
  onOpenSettings,
}: HeaderProps) {
  const navItems: Array<SlidingTabItem<AppView>> = [
    { id: 'studio', label: 'Studio', icon: <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> },
    { id: 'search', label: 'Search', icon: <Search className="h-3.5 w-3.5 sm:h-4 sm:w-4" /> },
    {
      id: 'vault',
      label: 'Vault',
      icon: <Bookmark className="h-3.5 w-3.5 sm:h-4 sm:w-4" />,
      badge: vaultCount,
    },
  ];

  const iconButtonClass = `rounded-xl border p-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400/50 ${
    darkMode
      ? 'border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 hover:text-white'
      : 'border-stone-200 bg-white text-zinc-700 hover:bg-stone-100'
  }`;

  return (
    <header
      className={`sticky top-0 z-20 border-b backdrop-blur-md transition-colors ${
        darkMode
          ? 'border-zinc-800 bg-zinc-950/85 text-zinc-100'
          : 'border-stone-200 bg-stone-50/85 text-zinc-900'
      }`}
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onSelectView('studio')}
          className="flex items-center gap-2.5 text-left focus:outline-none"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 shadow-sm">
            <svg className="h-5 w-5" viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <path
                d="M14 34.5C14 25.5 19 18.5 26.5 15.5L29 20C24 22.5 21.8 26 21.5 30H27C28.6 30 30 31.4 30 33V44C30 45.6 28.6 47 27 47H17C15.4 47 14 45.6 14 44V34.5ZM34 34.5C34 25.5 39 18.5 46.5 15.5L49 20C44 22.5 41.8 26 41.5 30H47C48.6 30 50 31.4 50 33V44C50 45.6 48.6 47 47 47H37C35.4 47 34 45.6 34 44V34.5Z"
                fill="#18181b"
              />
            </svg>
          </span>
          <div>
            <span className="block text-sm font-semibold tracking-tight sm:text-base">
              Get Advice
            </span>
            <span className={`hidden text-xs sm:block ${darkMode ? 'text-zinc-400' : 'text-stone-500'}`}>
              Wisdom Studio &amp; Journal
            </span>
          </div>
        </button>

        <SlidingTabs
          items={navItems}
          value={activeView}
          onChange={onSelectView}
          ariaLabel="Primary navigation"
          darkMode={darkMode}
        />

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className={`${iconButtonClass} ${darkMode ? 'text-amber-300' : ''}`}
          >
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Open studio settings"
            className={iconButtonClass}
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
