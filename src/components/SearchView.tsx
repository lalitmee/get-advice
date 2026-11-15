import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Bookmark, Loader2, Search as SearchIcon } from 'lucide-react';
import { searchAdvice } from '../services/adviceApi';
import { AdviceSlip, SavedSlip } from '../types/advice';

interface SearchViewProps {
  savedSlips: SavedSlip[];
  isSaved: (id: number) => boolean;
  onToggleSave: (slip: AdviceSlip) => void;
  onOpenInStudio: (slip: AdviceSlip) => void;
  darkMode: boolean;
}

const QUICK_TOPICS = ['happiness', 'work', 'fear', 'patience', 'love', 'time', 'success'];

export default function SearchView({
  savedSlips,
  isSaved,
  onToggleSave,
  onOpenInStudio,
  darkMode,
}: SearchViewProps) {
  const [query, setQuery] = useState('');
  const [apiResults, setApiResults] = useState<AdviceSlip[]>([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setApiResults([]);
      setMessage('');
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      try {
        const { slips, message: apiMessage } = await searchAdvice(trimmed, controller.signal);
        setApiResults(slips);
        setMessage(apiMessage);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setApiResults([]);
          setMessage('Search failed. Check your connection and try again.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const vaultMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return savedSlips.filter(
      item =>
        item.advice.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q) ||
        item.tags.some(tag => tag.toLowerCase().includes(q))
    );
  }, [query, savedSlips]);

  const cardClass = darkMode
    ? 'border-zinc-800 bg-zinc-900/70 text-zinc-100'
    : 'border-stone-200 bg-white text-zinc-900';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Search Wisdom</h1>
        <p className={`mt-1 text-sm ${darkMode ? 'text-zinc-400' : 'text-stone-600'}`}>
          Search across the AdviceSlip library and your personal saved reflections.
        </p>
      </div>

      <div className="relative">
        <SearchIcon
          className={`pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 ${
            darkMode ? 'text-zinc-500' : 'text-stone-400'
          }`}
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="Try 'happiness', 'work', 'fear', 'patience'..."
          aria-label="Search for advice"
          className={`w-full rounded-2xl border py-3.5 pr-11 pl-11 text-sm transition focus:border-amber-400/70 focus:outline-none focus:ring-2 focus:ring-amber-400/20 ${
            darkMode
              ? 'border-zinc-800 bg-zinc-900 text-zinc-100 placeholder:text-zinc-500'
              : 'border-stone-200 bg-white text-zinc-900 placeholder:text-stone-400'
          }`}
        />
        {loading && (
          <Loader2 className="absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 animate-spin text-amber-500" />
        )}
      </div>

      {!query.trim() && (
        <div className="space-y-2.5">
          <p className={`text-xs font-medium uppercase tracking-wider ${darkMode ? 'text-zinc-500' : 'text-stone-500'}`}>
            Explore Topics
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_TOPICS.map(topic => (
              <button
                key={topic}
                type="button"
                onClick={() => setQuery(topic)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium capitalize transition ${
                  darkMode
                    ? 'border-zinc-800 bg-zinc-900/80 text-zinc-300 hover:border-amber-400/50 hover:text-amber-300'
                    : 'border-stone-200 bg-white text-stone-700 hover:border-amber-500/50 hover:text-amber-700'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>
        </div>
      )}

      {vaultMatches.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-500">
            In Your Vault ({vaultMatches.length})
          </h2>
          <div className="space-y-2">
            {vaultMatches.map(item => (
              <div
                key={`vault-${item.id}`}
                className={`flex items-start justify-between gap-4 rounded-2xl border p-4 ${cardClass}`}
              >
                <div className="space-y-1">
                  <div className="space-y-1">
                    <p className="font-serif text-lg leading-snug">&ldquo;{item.advice}&rdquo;</p>
                    {item.category && (
                      <span className="inline-block rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-amber-500">
                        {item.category}
                      </span>
                    )}
                  </div>
                  {item.note && (
                    <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-stone-600'}`}>
                      Note: {item.note}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => onOpenInStudio(item)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1.5 text-xs font-medium text-amber-500 hover:bg-amber-500/25"
                >
                  <span>Studio</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {message && apiResults.length === 0 && !loading && (
        <p role="status" className={`text-sm ${darkMode ? 'text-zinc-400' : 'text-stone-600'}`}>
          {message}
        </p>
      )}

      {apiResults.length > 0 && (
        <section className="space-y-3">
          <h2 className={`text-xs font-semibold uppercase tracking-wider ${darkMode ? 'text-zinc-400' : 'text-stone-500'}`}>
            AdviceSlip Library ({apiResults.length})
          </h2>
          <div className="space-y-2">
            {apiResults.map(item => {
              const saved = isSaved(item.id);
              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between gap-4 rounded-2xl border p-4 transition ${cardClass}`}
                >
                  <div className="space-y-1">
                    <p className="font-serif text-lg leading-snug">&ldquo;{item.advice}&rdquo;</p>
                    {item.category && (
                      <span className="inline-block rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-amber-500">
                        {item.category}
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleSave(item)}
                      aria-label={saved ? 'Remove from vault' : 'Save to vault'}
                      className={`rounded-lg p-2 transition ${
                        saved
                          ? 'bg-amber-500/15 text-amber-500'
                          : darkMode
                            ? 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
                            : 'text-stone-500 hover:bg-stone-100 hover:text-zinc-900'
                      }`}
                    >
                      <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenInStudio(item)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                        darkMode
                          ? 'border-zinc-700 hover:bg-zinc-800'
                          : 'border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      <span>Open</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
