import { useEffect } from 'react';

interface ShortcutHandlers {
  onNext?: () => void;
  onSave?: () => void;
  onSearch?: () => void;
  onExport?: () => void;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || target.isContentEditable;
}

export function useKeyboardShortcuts({ onNext, onSave, onSearch, onExport }: ShortcutHandlers) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isEditableTarget(event.target)) return;

      if (event.key === ' ' || event.key === 'ArrowRight') {
        if (onNext) {
          event.preventDefault();
          onNext();
        }
      } else if (event.key.toLowerCase() === 's') {
        if (onSave) {
          event.preventDefault();
          onSave();
        }
      } else if (event.key === '/') {
        if (onSearch) {
          event.preventDefault();
          onSearch();
        }
      } else if (event.key.toLowerCase() === 'e') {
        if (onExport) {
          event.preventDefault();
          onExport();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onNext, onSave, onSearch, onExport]);
}
