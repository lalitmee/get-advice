import { useCallback, useEffect, useState } from 'react';
import { AdviceSlip, CardThemeId, SavedSlip } from '../types/advice';

const VAULT_STORAGE_KEY = 'get-advice:vault:v1';

function readVault(): SavedSlip[] {
  try {
    const raw = localStorage.getItem(VAULT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedSlip[]) : [];
  } catch {
    return [];
  }
}

export function useVault() {
  const [savedSlips, setSavedSlips] = useState<SavedSlip[]>(() => readVault());

  useEffect(() => {
    try {
      localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(savedSlips));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedSlips]);

  const isSaved = useCallback(
    (id: number) => savedSlips.some(item => item.id === id),
    [savedSlips]
  );

  const getSaved = useCallback(
    (id: number) => savedSlips.find(item => item.id === id),
    [savedSlips]
  );

  const toggleSave = useCallback(
    (slip: AdviceSlip, themeId: CardThemeId, isDaily = false) => {
      setSavedSlips(prev => {
        if (prev.some(item => item.id === slip.id)) {
          return prev.filter(item => item.id !== slip.id);
        }
        const entry: SavedSlip = {
          ...slip,
          savedAt: new Date().toISOString(),
          note: '',
          tags: isDaily ? ['daily'] : [],
          themeId,
          isDaily,
        };
        return [entry, ...prev];
      });
    },
    []
  );

  const updateEntry = useCallback(
    (id: number, patch: Partial<Pick<SavedSlip, 'note' | 'tags' | 'themeId'>>) => {
      setSavedSlips(prev =>
        prev.map(item => (item.id === id ? { ...item, ...patch } : item))
      );
    },
    []
  );

  const removeEntry = useCallback((id: number) => {
    setSavedSlips(prev => prev.filter(item => item.id !== id));
  }, []);

  const exportVaultJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(savedSlips, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `get-advice-vault-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }, [savedSlips]);

  const importVaultJson = useCallback(async (file: File): Promise<number> => {
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed)) {
      throw new Error('Invalid vault backup file.');
    }

    const validItems = parsed.filter(
      (item): item is SavedSlip =>
        typeof item === 'object' &&
        item !== null &&
        typeof item.id === 'number' &&
        typeof item.advice === 'string'
    );

    let addedCount = 0;
    setSavedSlips(prev => {
      const existingIds = new Set(prev.map(item => item.id));
      const newOnes = validItems.filter(item => !existingIds.has(item.id));
      addedCount = newOnes.length;
      return [...newOnes, ...prev];
    });
    return addedCount;
  }, []);

  return {
    savedSlips,
    isSaved,
    getSaved,
    toggleSave,
    updateEntry,
    removeEntry,
    exportVaultJson,
    importVaultJson,
  };
}
