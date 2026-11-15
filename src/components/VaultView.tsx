import { ChangeEvent, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Download, Trash2, Upload } from 'lucide-react';
import { CARD_THEMES } from '../data/themes';
import { AdviceSlip, SavedSlip } from '../types/advice';

interface VaultViewProps {
  savedSlips: SavedSlip[];
  onUpdateEntry: (id: number, patch: Partial<Pick<SavedSlip, 'note' | 'tags'>>) => void;
  onRemoveEntry: (id: number) => void;
  onOpenInStudio: (slip: AdviceSlip) => void;
  onGoToStudio: () => void;
  onExportJson: () => void;
  onImportJson: (file: File) => Promise<number>;
  darkMode: boolean;
}

export default function VaultView({
  savedSlips,
  onUpdateEntry,
  onRemoveEntry,
  onOpenInStudio,
  onGoToStudio,
  onExportJson,
  onImportJson,
  darkMode,
}: VaultViewProps) {
  const [filterText, setFilterText] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [importStatus, setImportStatus] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    savedSlips.forEach(item => item.tags.forEach(tag => tagSet.add(tag)));
    return Array.from(tagSet).sort();
  }, [savedSlips]);

  const filteredSlips = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    return savedSlips.filter(item => {
      const matchesTag = selectedTag === 'all' || item.tags.includes(selectedTag);
      const matchesText =
        !q ||
        item.advice.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q) ||
        item.tags.some(tag => tag.toLowerCase().includes(q));
      return matchesTag && matchesText;
    });
  }, [savedSlips, filterText, selectedTag]);

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const added = await onImportJson(file);
      setImportStatus(`Imported ${added} new ${added === 1 ? 'entry' : 'entries'}.`);
    } catch {
      setImportStatus('Could not import file. Make sure it is a valid vault JSON backup.');
    } finally {
      event.target.value = '';
    }
  };

  const surfaceClass = darkMode
    ? 'border-zinc-800 bg-zinc-900/70 text-zinc-100'
    : 'border-stone-200 bg-white text-zinc-900';

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Personal Vault</h1>
          <p className={`mt-1 text-sm ${darkMode ? 'text-zinc-400' : 'text-stone-600'}`}>
            {savedSlips.length} saved {savedSlips.length === 1 ? 'slip' : 'slips'} &amp; reflections stored locally on your device.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${surfaceClass}`}
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import JSON</span>
          </button>
          <button
            type="button"
            onClick={onExportJson}
            disabled={savedSlips.length === 0}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition disabled:opacity-40 ${surfaceClass}`}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {importStatus && (
        <p role="status" className="text-xs font-medium text-amber-500">
          {importStatus}
        </p>
      )}

      {savedSlips.length > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="search"
            value={filterText}
            onChange={event => setFilterText(event.target.value)}
            placeholder="Filter saved advice or notes..."
            className={`min-w-60 flex-1 rounded-xl border px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 ${
              darkMode
                ? 'border-zinc-800 bg-zinc-900 text-zinc-100 placeholder:text-zinc-500'
                : 'border-stone-200 bg-white text-zinc-900 placeholder:text-stone-400'
            }`}
          />

          {allTags.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {['all', ...allTags].map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(tag)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    selectedTag === tag
                      ? 'bg-amber-500 text-zinc-950'
                      : darkMode
                        ? 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                        : 'bg-stone-200/70 text-stone-600 hover:text-zinc-900'
                  }`}
                >
                  {tag === 'all' ? 'All' : `#${tag}`}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {filteredSlips.length === 0 ? (
        <div className={`rounded-3xl border p-10 text-center ${surfaceClass}`}>
          <p className="text-xl font-semibold">
            {savedSlips.length === 0 ? 'Your vault is empty' : 'No matching entries'}
          </p>
          <p className={`mx-auto mt-2 max-w-md text-sm ${darkMode ? 'text-zinc-400' : 'text-stone-500'}`}>
            {savedSlips.length === 0
              ? 'Save any advice from the Studio or Search tab to start building your personal wisdom journal.'
              : 'Try clearing your filter or selecting a different tag.'}
          </p>
          {savedSlips.length === 0 && (
            <button
              type="button"
              onClick={onGoToStudio}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-amber-400"
            >
              Explore Daily Advice
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filteredSlips.map(entry => {
            const theme = CARD_THEMES[entry.themeId] ?? CARD_THEMES.paper;
            return (
              <article
                key={entry.id}
                className={`flex flex-col justify-between gap-4 rounded-2xl border p-5 ${surfaceClass}`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs opacity-60">
                    <span>
                      #{entry.id} · {new Date(entry.savedAt).toLocaleDateString()}
                    </span>
                    <span
                      className="inline-block h-3 w-3 rounded-full border"
                      title={theme.name}
                      style={{ backgroundColor: theme.swatch, borderColor: theme.border }}
                    />
                  </div>

                  <p className="font-serif text-xl leading-snug">&ldquo;{entry.advice}&rdquo;</p>

                  <textarea
                    rows={2}
                    value={entry.note}
                    onChange={event => onUpdateEntry(entry.id, { note: event.target.value })}
                    placeholder="Add a personal reflection..."
                    aria-label={`Reflection note for advice ${entry.id}`}
                    className={`w-full resize-none rounded-xl border px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400 ${
                      darkMode
                        ? 'border-zinc-800 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500'
                        : 'border-stone-200 bg-stone-50 text-zinc-900 placeholder:text-stone-400'
                    }`}
                  />

                  <input
                    type="text"
                    value={entry.tags.join(', ')}
                    onChange={event =>
                      onUpdateEntry(entry.id, {
                        tags: event.target.value
                          .split(',')
                          .map(t => t.trim().toLowerCase())
                          .filter(Boolean),
                      })
                    }
                    placeholder="Tags (comma separated, e.g. focus, career)"
                    aria-label={`Tags for advice ${entry.id}`}
                    className={`w-full rounded-xl border px-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-amber-400 ${
                      darkMode
                        ? 'border-zinc-800 bg-zinc-950 text-zinc-100 placeholder:text-zinc-500'
                        : 'border-stone-200 bg-stone-50 text-zinc-900 placeholder:text-stone-400'
                    }`}
                  />
                </div>

                <div className="flex items-center justify-between border-t border-current/10 pt-3">
                  <button
                    type="button"
                    onClick={() => onRemoveEntry(entry.id)}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-rose-500 hover:bg-rose-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Remove</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenInStudio(entry)}
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-medium text-amber-500 hover:bg-amber-500/25"
                  >
                    <span>Open in Studio</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
